export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store');
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return response.status(503).json({ supabase: 'unconfigured' });
  try {
    const result = await fetch(`${url}/auth/v1/health`, {
      headers: { apikey: key },
      signal: AbortSignal.timeout(8000),
    });
    return response.status(result.ok ? 200 : 503).json({ supabase: result.ok ? 'connected' : 'unavailable' });
  } catch {
    return response.status(503).json({ supabase: 'unavailable' });
  }
}
