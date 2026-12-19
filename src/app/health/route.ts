export const dynamic = 'force-dynamic';

/** Liveness probe for Docker and the deploy workflow. It does not call the API. */
export function GET(): Response {
  return Response.json({ status: 'ok' });
}
