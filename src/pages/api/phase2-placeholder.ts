import type { APIRoute } from 'astro';

export const POST: APIRoute = async () => {
  return new Response(
    JSON.stringify({
      ok: false,
      phase: 'phase-1',
      message: 'Registration opens in Phase 2',
    }),
    {
      status: 501,
      headers: { 'Content-Type': 'application/json' },
    }
  );
};
