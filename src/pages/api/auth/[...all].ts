import type { APIRoute } from 'astro';
import { getAuth } from '../../../lib/auth';

export const ALL: APIRoute = async (context) => {
  const origin = new URL(context.request.url).origin;
  const auth = getAuth(origin);
  return auth.handler(context.request);
};
