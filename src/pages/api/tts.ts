import type { APIRoute } from "astro";
import {
  ELEVENLABS_API_KEY,
  ELEVENLABS_VOICE_ID,
  GEMINI_API_KEY,
  GOOGLE_TTS_API_KEY,
  GOOGLE_TTS_VOICE,
  OPENAI_API_KEY,
} from "astro:env/server";

export const prerender = false;

const TEACHER_INSTRUCTIONS =
  "Speak like a warm, joyful, expressive kindergarten teacher (similar to Ms. Rachel) teaching a 4-year-old child. " +
  "Use a bright, smiling, gentle, melodic sing-song cadence with crystal-clear enunciation, playful excitement, warm encouragement, and natural pauses.";

function wrapPcm16AsWav(pcmBytes: Uint8Array, sampleRate = 24000): Uint8Array {
  const wav = new Uint8Array(44 + pcmBytes.length);
  const view = new DataView(wav.buffer);
  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) wav[offset + i] = s.charCodeAt(i);
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + pcmBytes.length, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, pcmBytes.length, true);
  wav.set(pcmBytes, 44);
  return wav;
}

export const POST: APIRoute = async ({ request, locals }) => {
  if (!locals.user) {
    return new Response(JSON.stringify({ error: "Sign in required." }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  let text = "";
  let style = "teacher";
  try {
    const body = (await request.json()) as { text?: string; style?: string };
    text = String(body.text ?? "").trim().slice(0, 420);
    style = String(body.style ?? "teacher");
  } catch {
    return new Response(JSON.stringify({ error: "Invalid request body." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (!text) {
    return new Response(JSON.stringify({ error: "Text is required." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const geminiKey = GEMINI_API_KEY?.trim();
  const googleKey = GOOGLE_TTS_API_KEY?.trim();
  const openaiKey = OPENAI_API_KEY?.trim();
  const elevenKey = ELEVENLABS_API_KEY?.trim();

  // 1) Google AI Studio Gemini-TTS (free API key, true prompt-steered playful/bubbly kindergarten teacher!)
  if (geminiKey) {
    const customVoice = GOOGLE_TTS_VOICE?.trim();
    const geminiVoice = customVoice && !customVoice.includes("-") ? customVoice : "Aoede";
    const styleDirective =
      style === "celebrate"
        ? "Speak in a genuinely joyful, bubbly, smiling kindergarten teacher voice cheering warmly for a young child—playful, human, and never robotic:"
        : style === "count"
          ? "Speak in a playful, cheerful, bubbly kindergarten teacher voice counting clearly with a 4-year-old child:"
          : "Speak in a warm, playful, bubbly, cheerful kindergarten teacher voice who is happy and excited to be teaching her young student—completely human, smiling, and natural:";

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(geminiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${styleDirective} ${text}` }] }],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: geminiVoice } },
            },
          },
        }),
      },
    );

    if (res.ok) {
      const data = (await res.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ inlineData?: { data?: string; mimeType?: string } }> };
        }>;
      };
      const inline = data.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (inline?.data) {
        const binary = atob(inline.data);
        const rawBytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) rawBytes[i] = binary.charCodeAt(i);
        const isPcm = (inline.mimeType || "").toLowerCase().includes("pcm") || (inline.mimeType || "").toLowerCase().includes("l16");
        const outBytes = isPcm ? wrapPcm16AsWav(rawBytes, 24000) : rawBytes;
        return new Response(outBytes.buffer as ArrayBuffer, {
          status: 200,
          headers: {
            "Content-Type": isPcm ? "audio/wav" : inline.mimeType || "audio/mpeg",
            "Cache-Control": "private, max-age=86400",
            "X-TTS-Provider": "google-gemini-tts",
          },
        });
      }
    }
  }

  // 2) Google Cloud Chirp 3: HD (1M free chars/month, natural conversational voice).
  if (googleKey) {
    const customVoice = GOOGLE_TTS_VOICE?.trim();
    const chirpVoice = customVoice && customVoice.includes("-") ? customVoice : "en-US-Chirp3-HD-Aoede";
    const languageCode = chirpVoice.split("-").slice(0, 2).join("-") || "en-US";
    const res = await fetch("https://texttospeech.googleapis.com/v1/text:synthesize", {
      method: "POST",
      headers: {
        "X-Goog-Api-Key": googleKey,
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({
        input: { text },
        voice: { languageCode, name: chirpVoice },
        audioConfig: {
          audioEncoding: "MP3",
          speakingRate: style === "count" ? 0.88 : 0.94,
        },
      }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      return new Response(
        JSON.stringify({ error: `Google Cloud TTS error (${res.status})`, detail: detail.slice(0, 200) }),
        { status: 502, headers: { "Content-Type": "application/json" } },
      );
    }

    const data = (await res.json()) as { audioContent?: string };
    if (!data.audioContent) {
      return new Response(
        JSON.stringify({ error: "Google Cloud TTS returned empty audio." }),
        { status: 502, headers: { "Content-Type": "application/json" } },
      );
    }

    const binary = atob(data.audioContent);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

    return new Response(bytes, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "private, max-age=86400",
        "X-TTS-Provider": "google-chirp3-hd",
      },
    });
  }

  // Fallback to OpenAI gpt-4o-mini-tts when configured.
  if (openaiKey) {
    const extraDirection =
      style === "celebrate"
        ? " Sound extra delighted, cheering warmly and proudly for the child!"
        : style === "count"
          ? " Count clearly, cheerfully, and slowly like a playful preschool song."
          : "";

    const res = await fetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${openaiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini-tts",
        voice: "coral",
        input: text,
        instructions: TEACHER_INSTRUCTIONS + extraDirection,
        response_format: "mp3",
      }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      return new Response(
        JSON.stringify({ error: `OpenAI TTS error (${res.status})`, detail: detail.slice(0, 200) }),
        { status: 502, headers: { "Content-Type": "application/json" } },
      );
    }

    const audio = await res.arrayBuffer();
    return new Response(audio, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "private, max-age=86400",
        "X-TTS-Provider": "openai",
      },
    });
  }

  if (elevenKey) {
    // Default to ElevenLabs "Sarah" (EXAVITQu4vr4xnSDxMaL) — warm, friendly, natural female voice
    const voiceId = (ELEVENLABS_VOICE_ID?.trim() || "EXAVITQu4vr4xnSDxMaL");
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`, {
      method: "POST",
      headers: {
        "xi-api-key": elevenKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        model_id: "eleven_turbo_v2_5",
        voice_settings: {
          stability: 0.42,
          similarity_boost: 0.8,
          style: 0.65,
          use_speaker_boost: true,
        },
      }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      return new Response(
        JSON.stringify({ error: `ElevenLabs TTS error (${res.status})`, detail: detail.slice(0, 200) }),
        { status: 502, headers: { "Content-Type": "application/json" } },
      );
    }

    const audio = await res.arrayBuffer();
    return new Response(audio, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "private, max-age=86400",
        "X-TTS-Provider": "elevenlabs",
      },
    });
  }

  return new Response(
    JSON.stringify({ error: "No studio TTS API key configured." }),
    { status: 501, headers: { "Content-Type": "application/json" } },
  );
};
