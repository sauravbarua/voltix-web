export const dynamic = 'force-dynamic';

/** Liveness for the web server itself (used later by Docker and the deploy check). */
export function GET(): Response {
  return Response.json({ status: 'ok' });
}
