import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { apiCommand, apiRequest, buildApiUrl } from './request';

function json(body: unknown, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'content-type': 'application/json' },
    ...init,
  });
}

function stubFetch(make: () => Response) {
  const fetchMock = vi.fn<typeof fetch>(async () => make());
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function firstCall(fetchMock: ReturnType<typeof stubFetch>) {
  const call = fetchMock.mock.calls[0];
  if (!call) throw new Error('fetch was not called');
  const [input, init] = call;
  return { url: String(input), init: init ?? {} };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('buildApiUrl', () => {
  it('adds the API prefix and skips empty query values', () => {
    expect(buildApiUrl('/products', { page: 2, q: '', brand: undefined, sale: null })).toBe(
      '/api/v1/products?page=2',
    );
  });

  it('encodes values and accepts an absolute base URL', () => {
    expect(buildApiUrl('/products', { q: 'écran 4K' }, 'http://localhost:4000')).toBe(
      'http://localhost:4000/api/v1/products?q=%C3%A9cran+4K',
    );
  });

  it('rejects a path without a leading slash', () => {
    expect(() => buildApiUrl('products')).toThrow(/must start with/);
  });
});

describe('apiRequest', () => {
  const schema = z.object({ items: z.array(z.number()) });

  it('validates and returns the JSON answer', async () => {
    const fetchMock = stubFetch(() => json({ items: [1, 2] }));

    const result = await apiRequest('/products', schema, { query: { page: 2, q: undefined } });
    const { url, init } = firstCall(fetchMock);

    expect(result).toEqual({ items: [1, 2] });
    expect(url).toBe('/api/v1/products?page=2');
    expect(init.method).toBe('GET');
    expect(init.credentials).toBe('same-origin');
    expect(new Headers(init.headers).get('accept')).toBe('application/json');
  });

  it('sends a JSON body with its content type', async () => {
    const fetchMock = stubFetch(() => json({ items: [] }));

    await apiRequest('/auth/login', schema, { method: 'POST', body: { email: 'a@b.fr' } });
    const { init } = firstCall(fetchMock);

    expect(init.method).toBe('POST');
    expect(init.body).toBe('{"email":"a@b.fr"}');
    expect(new Headers(init.headers).get('content-type')).toBe('application/json');
  });

  it('turns a flat error body into an ApiError', async () => {
    stubFetch(() =>
      json({ code: 'PRODUCT_NOT_FOUND', message: 'Produit introuvable.' }, { status: 404 }),
    );

    await expect(apiRequest('/products/x', schema)).rejects.toMatchObject({
      name: 'ApiError',
      status: 404,
      code: 'PRODUCT_NOT_FOUND',
      message: 'Produit introuvable.',
    });
  });

  it('turns a nested error body with several messages into an ApiError', async () => {
    stubFetch(() =>
      json(
        {
          error: {
            code: 'VALIDATION_FAILED',
            message: ['Email invalide.', 'Mot de passe requis.'],
          },
        },
        { status: 400, headers: { 'x-request-id': 'req_42' } },
      ),
    );

    await expect(apiRequest('/auth/login', schema, { method: 'POST' })).rejects.toMatchObject({
      status: 400,
      code: 'VALIDATION_FAILED',
      message: 'Email invalide. Mot de passe requis.',
      requestId: 'req_42',
    });
  });

  it('falls back to the HTTP status when the error body is not JSON', async () => {
    stubFetch(() => new Response('Bad gateway', { status: 503 }));

    await expect(apiRequest('/products', schema)).rejects.toMatchObject({
      status: 503,
      code: 'HTTP_503',
      message: 'La requête a échoué (503).',
    });
  });

  it('reports INVALID_RESPONSE when the answer does not match the schema', async () => {
    stubFetch(() => json({ items: 'oops' }));

    await expect(apiRequest('/products', schema)).rejects.toMatchObject({
      code: 'INVALID_RESPONSE',
    });
  });

  it('reports INVALID_RESPONSE when a successful answer is not JSON', async () => {
    stubFetch(() => new Response('oops', { status: 200 }));

    await expect(apiRequest('/products', schema)).rejects.toMatchObject({
      code: 'INVALID_RESPONSE',
    });
  });

  it('reports NETWORK_ERROR when the request cannot be sent', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockRejectedValue(new TypeError('fetch failed')));

    await expect(apiRequest('/products', schema)).rejects.toMatchObject({
      status: 0,
      code: 'NETWORK_ERROR',
    });
  });

  it('lets an abort through untouched', async () => {
    const aborted = new DOMException('aborted', 'AbortError');
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockRejectedValue(aborted));

    await expect(apiRequest('/products', schema)).rejects.toMatchObject({ name: 'AbortError' });
  });
});

describe('apiCommand', () => {
  it('resolves with nothing on a 204', async () => {
    stubFetch(() => new Response(null, { status: 204 }));

    await expect(apiCommand('/auth/logout', { method: 'POST' })).resolves.toBeUndefined();
  });
});
