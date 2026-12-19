import type { z } from 'zod';
import { API_PREFIX } from '@/lib/api/config';
import { ApiError } from '@/lib/api/errors';

export type QueryValue = string | number | boolean | null | undefined;
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface ApiRequestOptions {
  method?: HttpMethod;
  query?: Record<string, QueryValue>;
  /** Sent as JSON, or as multipart/form-data when it is a FormData. */
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  /** '' = same origin (the browser, through the web proxy). An absolute origin on the server. */
  baseUrl?: string;
  cache?: RequestCache;
  next?: { revalidate?: number | false; tags?: string[] };
}

export function buildApiUrl(
  path: string,
  query: Record<string, QueryValue> = {},
  baseUrl = '',
): string {
  if (!path.startsWith('/')) {
    throw new Error(`API path must start with "/": ${path}`);
  }
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue;
    search.set(key, String(value));
  }
  const queryString = search.toString();
  return `${baseUrl}${API_PREFIX}${path}${queryString ? `?${queryString}` : ''}`;
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

type ExpiredListener = () => void;
const expiredListeners = new Set<ExpiredListener>();

/** Calls `listener` when a request is refused with 401 outside /auth. Returns an unsubscribe. */
export function onSessionExpired(listener: ExpiredListener): () => void {
  expiredListeners.add(listener);
  return () => {
    expiredListeners.delete(listener);
  };
}

function notifyIfExpired(path: string, status: number): void {
  // /auth answers 401 for a wrong password or no session yet: that is not an expiry.
  if (status !== 401 || path.startsWith('/auth/')) return;
  for (const listener of expiredListeners) listener();
}

async function execute(path: string, options: ApiRequestOptions): Promise<Response> {
  const url = buildApiUrl(path, options.query, options.baseUrl ?? '');
  const headers = new Headers({ accept: 'application/json', ...options.headers });

  let body: string | FormData | undefined;
  if (options.body instanceof FormData) {
    // The browser writes the multipart boundary itself: no content-type here.
    body = options.body;
  } else if (options.body !== undefined) {
    body = JSON.stringify(options.body);
    headers.set('content-type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method: options.method ?? 'GET',
      headers,
      body,
      signal: options.signal,
      cache: options.cache,
      next: options.next,
      credentials: 'same-origin',
    });
  } catch (cause) {
    if (isAbortError(cause)) throw cause;
    throw new ApiError({
      status: 0,
      code: 'NETWORK_ERROR',
      message: 'Le serveur est injoignable. Vérifiez votre connexion et réessayez.',
      cause,
    });
  }

  if (!response.ok) {
    notifyIfExpired(path, response.status);
    throw await ApiError.fromResponse(response);
  }
  return response;
}

function invalidResponse(response: Response, details?: unknown): ApiError {
  return new ApiError({
    status: response.status,
    code: 'INVALID_RESPONSE',
    message: 'La réponse du serveur est inattendue.',
    details,
  });
}

/** Calls the API and validates the JSON answer with a Zod schema. */
export async function apiRequest<S extends z.ZodType>(
  path: string,
  schema: S,
  options: ApiRequestOptions = {},
): Promise<z.output<S>> {
  const response = await execute(path, options);

  let payload: unknown;
  try {
    const text = await response.text();
    payload = text ? (JSON.parse(text) as unknown) : undefined;
  } catch {
    throw invalidResponse(response);
  }

  const parsed = schema.safeParse(payload);
  if (!parsed.success) throw invalidResponse(response, parsed.error.issues);
  return parsed.data;
}

/** Calls the API when no body is expected back (204 and similar). */
export async function apiCommand(path: string, options: ApiRequestOptions = {}): Promise<void> {
  const response = await execute(path, options);
  await response.text();
}
