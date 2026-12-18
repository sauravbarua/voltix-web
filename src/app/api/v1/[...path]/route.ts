import { proxyToApi } from '@/lib/api/proxy';
import { getEnv } from '@/lib/env';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Same-origin proxy to the API: the browser only ever talks to this site, so the
 * cookies (SameSite=Lax) and the Origin check keep working.
 */
function handler(request: Request): Promise<Response> {
  return proxyToApi(request, getEnv().API_URL);
}

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;
