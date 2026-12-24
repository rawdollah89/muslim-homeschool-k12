// @ts-check
import { defineConfig, envField } from 'astro/config';

import cloudflare from '@astrojs/cloudflare';

import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  adapter: cloudflare(),
  integrations: [mdx(), react()],

  env: {
    schema: {
      SUPABASE_URL: envField.string({ context: 'server', access: 'public' }),
      SUPABASE_ANON_KEY: envField.string({ context: 'server', access: 'public' }),
      GEMINI_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      GOOGLE_TTS_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      GOOGLE_TTS_VOICE: envField.string({ context: 'server', access: 'public', optional: true }),
      OPENAI_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      ELEVENLABS_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      ELEVENLABS_VOICE_ID: envField.string({ context: 'server', access: 'public', optional: true }),
    },
  },

  vite: {
    plugins: [tailwindcss()]
  }
});