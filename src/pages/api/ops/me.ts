import type { APIRoute } from 'astro';
import { getStaffContext } from '../../../lib/auth';

export const GET: APIRoute = async ({ request, url }) => {
  const staff = await getStaffContext(request, url.origin);
  if (!staff) {
    return Response.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  return Response.json({ ok: true, ...staff });
};
