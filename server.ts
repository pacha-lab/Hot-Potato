import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const UPSTREAM_AI_URL = 'https://model.bu.ac.th/v1/chat/completions';
const UPSTREAM_MODEL = 'bu-nai/gemma-4-31b-it';

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '16kb' }));

  app.post('/api/culinary-assistant', async (req, res) => {
    const rawPrompt = req.body?.userPrompt;
    if (typeof rawPrompt !== 'string') {
      res.status(400).json({ error: 'Please enter a valid question.' });
      return;
    }

    const userPrompt = rawPrompt.trim();
    if (!userPrompt || userPrompt.length > 500) {
      res.status(400).json({
        error: 'Question must be between 1 and 500 characters.',
      });
      return;
    }

    const apiKey = (
      process.env.BU_AI_API_KEY ||
      process.env.VITE_BU_AI_API_KEY ||
      ''
    ).trim();

    if (!apiKey) {
      res.status(503).json({
        error:
          'The Culinary Assistant API key (BU_AI_API_KEY) is not configured in server secrets yet.',
      });
      return;
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      const upstreamRes = await fetch(UPSTREAM_AI_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: UPSTREAM_MODEL,
          messages: [
            {
              role: 'system',
              content:
                'You are a helpful culinary assistant. Reply in concise, plain English.',
            },
            {
              role: 'user',
              content: userPrompt,
            },
          ],
          temperature: 0.3,
        }),
      });

      clearTimeout(timeoutId);

      if (!upstreamRes.ok) {
        res.status(502).json({
          error: 'The culinary assistant service could not process this request right now.',
        });
        return;
      }

      const data = (await upstreamRes.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const reply = (data.choices?.[0]?.message?.content || '').trim();

      if (!reply) {
        res.status(502).json({
          error: 'No response was returned by the culinary assistant.',
        });
        return;
      }

      res.json({ reply });
    } catch {
      res.status(504).json({
        error: 'Timed out while contacting the culinary assistant service.',
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Hot Potato server listening on port ${port}`);
  });
}

startServer();
