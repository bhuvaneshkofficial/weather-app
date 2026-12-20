import dotenv from 'dotenv';
import express, {type Request, type Response} from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const WEATHER_API_BASE = 'https://api.weatherapi.com/v1/current.json';

function parseUpstreamError(payload: unknown, fallback: string): string {
  if (
    payload &&
    typeof payload === 'object' &&
    'error' in payload &&
    payload.error &&
    typeof payload.error === 'object' &&
    'message' in payload.error &&
    typeof payload.error.message === 'string' &&
    payload.error.message.trim().length > 0
  ) {
    return payload.error.message.trim();
  }
  return fallback;
}

async function createServer() {
  const app = express();
  app.disable('x-powered-by');

  app.get('/api/weather', async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');

    const rawQuery = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (!rawQuery) {
      res.status(400).json({
        error: {message: 'Please provide a city name.'},
      });
      return;
    }

    if (rawQuery.length > 120) {
      res.status(400).json({
        error: {message: 'City query is too long.'},
      });
      return;
    }

    const apiKey = process.env.WEATHER_API_KEY?.trim();
    if (!apiKey) {
      res.status(500).json({
        error: {message: 'Weather service is not configured on the server.'},
      });
      return;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      const url = `${WEATHER_API_BASE}?key=${encodeURIComponent(apiKey)}&q=${encodeURIComponent(rawQuery)}`;
      const upstream = await fetch(url, {
        method: 'GET',
        headers: {Accept: 'application/json'},
        signal: controller.signal,
      });

      const contentType = upstream.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        res.status(502).json({
          error: {message: 'Weather service returned an unexpected response.'},
        });
        return;
      }

      const data: unknown = await upstream.json();

      if (!upstream.ok || (data && typeof data === 'object' && 'error' in data)) {
        const message = parseUpstreamError(
          data,
          'Could not retrieve weather for that location.',
        );
        const status = upstream.status >= 400 && upstream.status < 600 ? upstream.status : 400;
        res.status(status).json({error: {message}});
        return;
      }

      res.status(200).json(data);
    } catch {
      res.status(502).json({
        error: {message: 'Network error — could not reach the weather service.'},
      });
    } finally {
      clearTimeout(timeoutId);
    }
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LookUp · Weather server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err instanceof Error ? err.message : 'Unknown error');
  process.exit(1);
});
