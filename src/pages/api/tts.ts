import type { APIRoute } from "astro";
import {
  ELEVENLABS_API_KEY,
  ELEVENLABS_VOICE_ID,
  OPENAI_API_KEY,
} from "astro:env/server";

export const prerender = false;

const TEACHER_INSTRUCTIONS =
  "Speak like a warm, joyful, expressive kindergarten teacher (similar to Ms. Rachel) teaching a 4-year-old child. " +
  "Use a bright, smiling, gentle, melodic sing-song cadence with crystal-clear enunciation, playful excitement, warm encouragement, and natural pauses.";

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

  const openaiKey = OPENAI_API_KEY?.trim();
  const elevenKey = ELEVENLABS_API_KEY?.trim();

  // Prefer OpenAI gpt-4o-mini-tts when configured because it supports explicit Ms. Rachel acting instructions.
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
