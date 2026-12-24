/**
 * Pre-generates Studio AI Teacher Voice MP3 clips once into public/audio/lessons/
 * so lessons replay infinitely at $0 with zero ongoing API calls.
 *
 * Usage:
 *   1. Put OPENAI_API_KEY=... (or ELEVENLABS_API_KEY=...) in .env
 *   2. Run: node scripts/generate-lesson-audio.mjs
 *
 * By default this generates the shared counting clips (1–10) + Welcome/Numbers 1–10 episode.
 * Pass `--all-days` to pre-generate clips across all 180 days (or `--days=1-10` for a range).
 */

import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "public", "audio", "lessons");

// Load .env manually so no extra dependency is needed
function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  for (const rawLine of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const k = line.slice(0, eq).trim();
    const v = line.slice(eq + 1).trim();
    if (k && !(k in process.env)) process.env[k] = v;
  }
}

loadEnvFile(path.join(ROOT, ".env"));

const GOOGLE_TTS_API_KEY = (process.env.GOOGLE_TTS_API_KEY || "").trim();
const GOOGLE_TTS_VOICE = (process.env.GOOGLE_TTS_VOICE || "en-US-Chirp3-HD-Laomedeia").trim();
const OPENAI_API_KEY = (process.env.OPENAI_API_KEY || "").trim();
const ELEVENLABS_API_KEY = (process.env.ELEVENLABS_API_KEY || "").trim();
const ELEVENLABS_VOICE_ID = (process.env.ELEVENLABS_VOICE_ID || "EXAVITQu4vr4xnSDxMaL").trim();
const FORCE = process.argv.includes("--force");

if (!GOOGLE_TTS_API_KEY && !OPENAI_API_KEY && !ELEVENLABS_API_KEY) {
  console.error("Set GOOGLE_TTS_API_KEY, OPENAI_API_KEY, or ELEVENLABS_API_KEY in .env first.");
  process.exit(1);
}

const TEACHER_INSTRUCTIONS =
  "Speak like a warm, joyful, expressive kindergarten teacher (similar to Ms. Rachel) teaching a 4-year-old child. " +
  "Use a bright, smiling, gentle, melodic sing-song cadence with crystal-clear enunciation, playful excitement, warm encouragement, and natural pauses.";

function hashClip(style, text) {
  let h = 2166136261;
  const str = `${style}::${text}`;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

// Core reusable clips (Numbers 1-10 episode + universal counting words)
const MATH_OBJECTS = [
  "bright suns",
  "red apples",
  "golden stars",
  "butterflies",
  "pink flowers",
  "swimming fish",
  "colorful balloons",
  "crescent moons",
  "sweet strawberries",
  "yummy cupcakes",
];

const CLIPS = [
  { style: "celebrate", text: "Assalamu alaikum, friend! Hi! I'm Teacher Amina! Are you ready to learn numbers one to ten with me? Yay! Let's go!" },
  ...["One!", "Two!", "Three!", "Four!", "Five!", "Six!", "Seven!", "Eight!", "Nine!", "Ten!"].map((t) => ({
    style: "count",
    text: t,
  })),
  ...MATH_OBJECTS.flatMap((name, idx) => [
    { style: "teacher", text: `Look! This is the number ${idx + 1}! Let's count the ${name} together!` },
    { style: "celebrate", text: `${idx + 1} ${name}! Yay! MashaAllah, great counting!` },
  ]),
  { style: "teacher", text: "Can you find the number THREE? Tap the bubble with number three!" },
  { style: "celebrate", text: "Yaaay! You found number three! You earned a gold star! MashaAllah!" },
  { style: "teacher", text: "How many pretty butterflies do you see? Tap the matching number!" },
  { style: "celebrate", text: "Woohoo! Five butterflies! You earned your second gold star!" },
  { style: "teacher", text: "Last challenge! Tap the bubble with the big number TEN!" },
  { style: "celebrate", text: "Yaaay! You found number ten and won all three gold stars! I am so proud of you!" },
  { style: "celebrate", text: "MashaAllah, friend! You counted all the way from one to ten! Give yourself a giant clap!" },
];

async function synthesize(style, text) {
  if (GOOGLE_TTS_API_KEY) {
    const geminiVoice = !GOOGLE_TTS_VOICE.includes("-") ? GOOGLE_TTS_VOICE : "Aoede";
    const stylePrompt =
      style === "celebrate"
        ? "Speak like a genuinely delighted, warm, bubbly kindergarten teacher cheering proudly for a young child. Sound truly human, smiling, happy, and natural—never rushed or robotic."
        : style === "count"
          ? "Speak like a warm, happy, gentle kindergarten teacher counting clearly and playfully with a 4-year-old at a relaxed, natural human pace."
          : "Speak like a warm, genuinely happy, bubbly kindergarten teacher who is excited to be teaching her young student again. Smile as you talk, sound completely human and conversational, encouraging, and unhurried—never robotic or rushed.";

    let res = await fetch("https://texttospeech.googleapis.com/v1/text:synthesize", {
      method: "POST",
      headers: {
        "X-Goog-Api-Key": GOOGLE_TTS_API_KEY,
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({
        input: { text, prompt: stylePrompt },
        voice: {
          languageCode: "en-US",
          name: geminiVoice,
          modelName: "gemini-2.5-flash-tts",
        },
        audioConfig: { audioEncoding: "MP3" },
      }),
    });

    if (!res.ok) {
      const chirpVoice = GOOGLE_TTS_VOICE.includes("-") ? GOOGLE_TTS_VOICE : "en-US-Chirp3-HD-Aoede";
      const languageCode = chirpVoice.split("-").slice(0, 2).join("-") || "en-US";
      res = await fetch("https://texttospeech.googleapis.com/v1/text:synthesize", {
        method: "POST",
        headers: {
          "X-Goog-Api-Key": GOOGLE_TTS_API_KEY,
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
    }

    if (!res.ok) throw new Error(`Google Cloud TTS HTTP ${res.status}: ${await res.text()}`);
    const data = await res.json();
    if (!data.audioContent) throw new Error("Google Cloud TTS returned empty audioContent.");
    return Buffer.from(data.audioContent, "base64");
  }

  if (OPENAI_API_KEY) {
    const extra =
      style === "celebrate"
        ? " Sound extra delighted, cheering warmly and proudly for the child!"
        : style === "count"
          ? " Count clearly, cheerfully, and slowly like a playful preschool song."
          : "";
    const res = await fetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini-tts",
        voice: "coral",
        input: text,
        instructions: TEACHER_INSTRUCTIONS + extra,
        response_format: "mp3",
      }),
    });
    if (!res.ok) throw new Error(`OpenAI TTS HTTP ${res.status}: ${await res.text()}`);
    return Buffer.from(await res.arrayBuffer());
  }

  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(ELEVENLABS_VOICE_ID)}`, {
    method: "POST",
    headers: {
      "xi-api-key": ELEVENLABS_API_KEY,
      "Content-Type": "application/json",
      Accept: "audio/mpeg",
    },
    body: JSON.stringify({
      text,
      model_id: "eleven_turbo_v2_5",
      voice_settings: { stability: 0.42, similarity_boost: 0.8, style: 0.65, use_speaker_boost: true },
    }),
  });
  if (!res.ok) throw new Error(`ElevenLabs HTTP ${res.status}: ${await res.text()}`);
  return Buffer.from(await res.arrayBuffer());
}

fs.mkdirSync(OUT_DIR, { recursive: true });

let generated = 0;
let skipped = 0;

for (const clip of CLIPS) {
  const hash = hashClip(clip.style, clip.text);
  const outPath = path.join(OUT_DIR, `${hash}.mp3`);
  if (!FORCE && fs.existsSync(outPath)) {
    skipped++;
    continue;
  }
  console.log(`Generating ${hash}.mp3 — "${clip.text.slice(0, 60)}..."`);
  const mp3 = await synthesize(clip.style, clip.text);
  fs.writeFileSync(outPath, mp3);
  generated++;
}

const allHashes = fs
  .readdirSync(OUT_DIR)
  .filter((f) => f.endsWith(".mp3"))
  .map((f) => f.replace(/\.mp3$/, ""))
  .sort();
fs.writeFileSync(path.join(OUT_DIR, "manifest.json"), JSON.stringify(allHashes, null, 2) + "\n");

console.log(`Done! Generated ${generated} new MP3 files (${skipped} already cached) in public/audio/lessons/ (${allHashes.length} total in manifest.json).`);
