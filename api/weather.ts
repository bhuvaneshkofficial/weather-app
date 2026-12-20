interface VercelRequest {
  method?: string;
  query: Record<string, string | string[] | undefined>;
}

interface VercelResponse {
  setHeader(name: string, value: string): void;
  status(code: number): VercelResponse;
  json(body: unknown): void;
}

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

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method && req.method !== 'GET') {
    res.status(405).json({error: {message: 'Method not allowed.'}});
    return;
  }

  const rawParam = req.query?.q;
  const rawQuery = (Array.isArray(rawParam) ? rawParam[0] : rawParam ?? '').trim();

  if (!rawQuery) {
    res.status(400).json({error: {message: 'Please provide a city name.'}});
    return;
  }

  if (rawQuery.length > 120) {
    res.status(400).json({error: {message: 'City query is too long.'}});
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
}
