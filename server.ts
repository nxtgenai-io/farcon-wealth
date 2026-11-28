import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

app.use(express.json({ limit: '12kb' }));

// API: AI Assistant. Shares prompt, guardrails and limits with worker/index.ts via src/content/ai/assistant.ts.
// Uses Gemini when GEMINI_API_KEY is set; otherwise returns the same fallback the Worker gives without an AI binding.
app.post('/api/ai', async (req, res) => {
  const { AI_FALLBACK_TEXT, AI_MAX_INPUT, AI_SYSTEM_PROMPT, cannedReply, clip, normaliseHistory, withRiskLine } = await import('./src/content/ai/assistant.ts');
  const { allowLead } = await import('./src/lib/api/sheetLead.ts');
  const fallback = (status = 503) => res.status(status).json({ ok: false, fallback: true, text: AI_FALLBACK_TEXT });

  const raw = req.body?.message;
  const message = clip(raw);
  if (!message) return res.status(400).json({ ok: false, error: 'Message is required.' });
  if (String(raw ?? '').trim().length > AI_MAX_INPUT) {
    return res.status(400).json({ ok: false, text: 'Please keep the question under 800 characters.' });
  }

  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown');
  if (!(await allowLead(`ai:${ip}`))) {
    return res.status(429).json({ ok: false, fallback: true, text: 'Too many questions just now. Please message us on WhatsApp, or try again in a few minutes.' });
  }

  const canned = cannedReply(message);
  if (canned) return res.json({ ok: true, text: canned.text });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return fallback();

  try {
    const ai = new GoogleGenAI({ apiKey });
    const contents = [
      ...normaliseHistory(req.body?.history).map((turn) => ({
        role: turn.role === 'user' ? 'user' : 'model',
        parts: [{ text: turn.content }],
      })),
      { role: 'user', parts: [{ text: message }] },
    ];
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents,
      config: {
        systemInstruction: AI_SYSTEM_PROMPT,
        temperature: 0.2,
        maxOutputTokens: 600,
      },
    });
    const text = withRiskLine(clip(response.text, 4000));
    if (!text) return fallback();
    return res.json({ ok: true, text });
  } catch (err) {
    console.error('Gemini API error:', err instanceof Error ? err.message : err);
    return fallback();
  }
});

app.get('/api/nav', async (_req, res) => {
  const { liveNavResponse } = await import('./src/lib/api/liveNav.ts');
  res.setHeader('Cache-Control', 'public, max-age=21600');
  res.json(await liveNavResponse());
});

app.get('/api/market', async (req, res) => {
  const { marketResponse } = await import('./src/lib/api/market.ts');
  const upstream = await marketResponse(`http://127.0.0.1${req.originalUrl}`);
  res.status(upstream.status);
  upstream.headers.forEach((value, key) => res.setHeader(key, value));
  res.send(Buffer.from(await upstream.arrayBuffer()));
});

// API: Lead Capture — validates, then forwards to LEADS_WEBHOOK_URL when set.
app.post('/api/leads', async (req, res) => {
  const { sanitiseLead, forwardLead, allowLead, verifyTurnstile } = await import('./src/lib/api/sheetLead.ts');
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown');
  if (!(await allowLead(ip))) {
    return res.status(429).json({ ok: false, success: false, message: 'Too many attempts. Please message us on WhatsApp.', error: 'Rate limit.' });
  }
  const sanitised = sanitiseLead(req.body);
  if (!sanitised.ok) {
    return res.status(400).json({ ok: false, success: false, error: sanitised.error, message: sanitised.error });
  }
  if (!(await verifyTurnstile(process.env.TURNSTILE_SECRET, sanitised.lead.turnstileToken, ip))) {
    return res.status(400).json({ ok: false, success: false, error: 'Please confirm you are not a robot.', message: 'Please confirm you are not a robot.' });
  }
  const result = await forwardLead(process.env.LEADS_WEBHOOK_URL, sanitised.lead, process.env.LEADS_SECRET);
  return res.status(result.status).json(result.body);
});

// Serve frontend
async function startServer() {
  if (!isProd) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Farcon Wealth] Server listening on port ${PORT} (Mode: ${isProd ? 'Production' : 'Development'})`);
  });
}

startServer();
