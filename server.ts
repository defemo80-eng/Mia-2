import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import process from 'node:process';
import { GoogleGenAI } from '@google/genai';

export type PhraseKey =
  | 'wow_hombre'
  | 'wow_mujer'
  | 'perfecto_hombre'
  | 'perfecto_mujer'
  | 'increible_hombre'
  | 'increible_mujer'
  | 'que_bien_hombre'
  | 'que_bien_mujer'
  | 'excelente_hombre'
  | 'excelente_mujer'
  | 'grandioso_hombre'
  | 'grandioso_mujer'
  | 'eres_dios_hombre'
  | 'eres_dios_mujer'
  | 'maravillosa_jugada_hombre'
  | 'maravillosa_jugada_mujer'
  | 'mente_maestra_hombre'
  | 'mente_maestra_mujer';

interface PhraseConfig {
  text: string;
  style: string;
  voice: 'Kore' | 'Fenrir';
}

const PHRASE_MAP: Record<PhraseKey, PhraseConfig> = {
  wow_hombre: {
    text: '¡Wow!',
    style: 'Energetic, amazed Latin American adult man exclaiming in delight at a great combo',
    voice: 'Fenrir',
  },
  wow_mujer: {
    text: '¡Wow!',
    style: 'Vibrant, excited Latin American adult woman exclaiming in cheerful amazement',
    voice: 'Kore',
  },
  perfecto_hombre: {
    text: '¡Perfecto!',
    style: 'Crisp, enthusiastic Latin American adult man arcade announcer celebrating a perfect fit',
    voice: 'Fenrir',
  },
  perfecto_mujer: {
    text: '¡Perfecto!',
    style: 'Warm, upbeat Latin American adult woman announcer celebrating a perfect fit',
    voice: 'Kore',
  },
  increible_hombre: {
    text: '¡Increíble!',
    style: 'Hype, charismatic Latin American adult man celebrating an awesome combo',
    voice: 'Fenrir',
  },
  increible_mujer: {
    text: '¡Increíble!',
    style: 'Expressive, joyful Latin American adult woman celebrating an awesome combo',
    voice: 'Kore',
  },
  que_bien_hombre: {
    text: '¡Qué bien!',
    style: 'Upbeat, friendly Latin American adult man praising a clean combo',
    voice: 'Fenrir',
  },
  que_bien_mujer: {
    text: '¡Qué bien!',
    style: 'Bright, encouraging Latin American adult woman praising a clean combo',
    voice: 'Kore',
  },
  excelente_hombre: {
    text: '¡Excelente!',
    style: 'Strong, triumphant Latin American adult man game host celebrating',
    voice: 'Fenrir',
  },
  excelente_mujer: {
    text: '¡Excelente!',
    style: 'Clear, celebratory Latin American adult woman announcer with arcade energy',
    voice: 'Kore',
  },
  grandioso_hombre: {
    text: '¡Grandioso!',
    style: 'Booming, celebratory Latin American adult man praising a big streak',
    voice: 'Fenrir',
  },
  grandioso_mujer: {
    text: '¡Grandioso!',
    style: 'Enthusiastic, radiant Latin American adult woman praising a big streak',
    voice: 'Kore',
  },
  eres_dios_hombre: {
    text: '¡Ya eres un dios!',
    style: 'Epic, amazed Latin American adult man esports announcer cheering a huge streak',
    voice: 'Fenrir',
  },
  eres_dios_mujer: {
    text: '¡Ya eres un dios!',
    style: 'Excited, awe-struck Latin American adult woman cheering an unstoppable streak',
    voice: 'Kore',
  },
  maravillosa_jugada_hombre: {
    text: '¡Maravillosa jugada!',
    style: 'Triumphant, enthusiastic Latin American adult man arcade announcer celebrating a winning move',
    voice: 'Fenrir',
  },
  maravillosa_jugada_mujer: {
    text: '¡Maravillosa jugada!',
    style: 'Joyful, triumphant Latin American adult woman announcer celebrating a winning move',
    voice: 'Kore',
  },
  mente_maestra_hombre: {
    text: '¡Eres una mente maestra!',
    style: 'Enthusiastic, impressed Latin American adult man game announcer celebrating a brilliant strategic combo',
    voice: 'Fenrir',
  },
  mente_maestra_mujer: {
    text: '¡Eres una mente maestra!',
    style: 'Joyful, impressed Latin American adult woman game announcer celebrating a brilliant strategic combo',
    voice: 'Kore',
  },
};

const apiKey = process.env.GEMINI_API_KEY;
const audioAi = apiKey
  ? new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

const wavCache = new Map<PhraseKey, Buffer>();
const inFlight = new Map<PhraseKey, Promise<Buffer>>();

async function synthesizePhraseWav(key: PhraseKey): Promise<Buffer> {
  const cached = wavCache.get(key);
  if (cached) return cached;

  const existing = inFlight.get(key);
  if (existing) return existing;

  const task = (async () => {
    if (!audioAi) {
      throw new Error('GEMINI_API_KEY is not configured');
    }

    const cfg = PHRASE_MAP[key];
    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-tts',
      input: [
        {
          type: 'text',
          text: cfg.text,
          annotations: [
            {
              type: 'speech_metadata',
              style: cfg.style,
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: 'es-US',
            voice: cfg.voice,
          },
        ],
      },
      store: false,
    });

    const audioData = interaction.output_audio?.data;
    if (!audioData) {
      throw new Error('TTS returned empty audio output');
    }

    const buf = Buffer.from(audioData, 'base64');
    wavCache.set(key, buf);
    return buf;
  })();

  inFlight.set(key, task);
  try {
    return await task;
  } finally {
    inFlight.delete(key);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.post('/api/tts-phrase', async (req, res) => {
    const rawKey = typeof req.body?.key === 'string' ? req.body.key : '';
    if (!(rawKey in PHRASE_MAP)) {
      res.status(400).json({ error: 'Invalid phrase key' });
      return;
    }

    const key = rawKey as PhraseKey;
    try {
      const wav = await synthesizePhraseWav(key);
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(wav);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'TTS generation failed';
      res.status(503).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    app.get('/dev-sw.js', (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript');
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      res.send(
        `self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => caches.delete(k)));
    await self.registration.unregister();
    const clients = await self.clients.matchAll({ type: 'window' });
    for (const c of clients) { try { c.navigate(c.url); } catch {} }
  })());
});`
      );
    });
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Bloocks Dash server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
