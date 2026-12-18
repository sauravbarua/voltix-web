import { API_PREFIX } from '@/lib/api/config';
import { getVisitorAddress } from '@/lib/api/visitor-address';

/** Request headers sent on to the API. Everything else is dropped on purpose. */
const FORWARDED_REQUEST_HEADERS = [
  'accept',
  'accept-language',
  'content-type',
  'cookie',
  'idempotency-key',
  'if-none-match',
  'origin',
  'user-agent',
  'x-request-id',
] as const;

const DROPPED_RESPONSE_HEADERS = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
  // fetch() has already decoded the body, so these would describe bytes we no longer send.
  'content-encoding',
  'content-length',
  // Re-added one by one below: several cookies must stay separate.
  'set-cookie',
]);

const STATUS_WITHOUT_BODY = new Set([204, 205, 304]);
const METHODS_WITHOUT_BODY = new Set(['GET', 'HEAD']);

export const MAX_BODY_BYTES = 10 * 1024 * 1024;
export const UPSTREAM_TIMEOUT_MS = 30_000;

/** The API URL for an incoming request, or null when it is not under /api/v1/. */
export function buildUpstreamUrl(requestUrl: string, apiOrigin: string): URL | null {
  const incoming = new URL(requestUrl);
  if (!incoming.pathname.startsWith(`${API_PREFIX}/`)) return null;
  return new URL(`${incoming.pathname}${incoming.search}`, apiOrigin);
}

export function buildUpstreamHeaders(incoming: Headers): Headers {
  const headers = new Headers();
  for (const name of FORWARDED_REQUEST_HEADERS) {
    const value = incoming.get(name);
    if (value !== null) headers.set(name, value);
  }
  // The API trusts exactly one proxy hop (this server) and reads the visitor from here.
  const visitor = getVisitorAddress(incoming);
  if (visitor) headers.set('x-forwarded-for', visitor);
  return headers;
}

export function buildDownstreamHeaders(upstream: Headers): Headers {
  const headers = new Headers();
  upstream.forEach((value, name) => {
    if (!DROPPED_RESPONSE_HEADERS.has(name.toLowerCase())) headers.append(name, value);
  });
  for (const cookie of upstream.getSetCookie()) {
    headers.append('set-cookie', cookie);
  }
  return headers;
}

function errorResponse(status: number, code: string, message: string): Response {
  return Response.json({ code, message }, { status });
}

/** Sends a request received by the web server on to the API and relays the answer. */
export async function proxyToApi(
  request: Request,
  apiOrigin: string,
  fetchImpl: typeof fetch = fetch,
): Promise<Response> {
  const target = buildUpstreamUrl(request.url, apiOrigin);
  if (!target) return errorResponse(404, 'NOT_FOUND', 'Route inconnue.');

  const tooLarge = () =>
    errorResponse(413, 'PAYLOAD_TOO_LARGE', 'La requête est trop volumineuse.');

  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) return tooLarge();

  let body: ArrayBuffer | undefined;
  if (!METHODS_WITHOUT_BODY.has(request.method)) {
    const bytes = await request.arrayBuffer();
    if (bytes.byteLength > MAX_BODY_BYTES) return tooLarge();
    if (bytes.byteLength > 0) body = bytes;
  }

  let upstream: Response;
  try {
    upstream = await fetchImpl(target, {
      method: request.method,
      headers: buildUpstreamHeaders(request.headers),
      body,
      redirect: 'manual',
      cache: 'no-store',
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      return errorResponse(504, 'UPSTREAM_TIMEOUT', 'Le serveur met trop de temps à répondre.');
    }
    return errorResponse(502, 'UPSTREAM_UNAVAILABLE', 'Le service est momentanément indisponible.');
  }

  return new Response(STATUS_WITHOUT_BODY.has(upstream.status) ? null : upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: buildDownstreamHeaders(upstream.headers),
  });
}
