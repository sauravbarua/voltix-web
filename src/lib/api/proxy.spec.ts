import { describe, expect, it, vi } from 'vitest';
import { MAX_BODY_BYTES, proxyToApi } from './proxy';

const API = 'http://localhost:4000';

function okJson(body: unknown = {}, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'content-type': 'application/json' },
    ...init,
  });
}

function mockFetch(make: () => Response = () => okJson()) {
  return vi.fn<typeof fetch>(async () => make());
}

function sent(fetchMock: ReturnType<typeof mockFetch>) {
  const call = fetchMock.mock.calls[0];
  if (!call) throw new Error('fetch was not called');
  const [input, init] = call;
  return {
    url: String(input),
    method: init?.method,
    body: init?.body,
    headers: new Headers(init?.headers),
  };
}

describe('proxyToApi: request side', () => {
  it('forwards the cookie, the Origin and the visitor address', async () => {
    const fetchMock = mockFetch();
    const request = new Request('http://localhost:3000/api/v1/me', {
      headers: {
        cookie: 'access_token=abc',
        origin: 'http://localhost:3000',
        'x-forwarded-for': '203.0.113.7',
      },
    });

    const response = await proxyToApi(request, API, fetchMock);
    const call = sent(fetchMock);

    expect(response.status).toBe(200);
    expect(call.url).toBe('http://localhost:4000/api/v1/me');
    expect(call.headers.get('cookie')).toBe('access_token=abc');
    expect(call.headers.get('origin')).toBe('http://localhost:3000');
    expect(call.headers.get('x-forwarded-for')).toBe('203.0.113.7');
  });

  it('sends the last X-Forwarded-For entry, not a client-supplied one', async () => {
    const fetchMock = mockFetch();
    const request = new Request('http://localhost:3000/api/v1/me', {
      headers: { 'x-forwarded-for': '1.1.1.1, 203.0.113.7' },
    });

    await proxyToApi(request, API, fetchMock);

    expect(sent(fetchMock).headers.get('x-forwarded-for')).toBe('203.0.113.7');
  });

  it('drops headers that are not on the allow-list', async () => {
    const fetchMock = mockFetch();
    const request = new Request('http://localhost:3000/api/v1/me', {
      headers: {
        authorization: 'Bearer stolen',
        'x-forwarded-host': 'evil.example',
        'x-custom': '1',
        accept: 'application/json',
      },
    });

    await proxyToApi(request, API, fetchMock);
    const { headers } = sent(fetchMock);

    expect(headers.get('authorization')).toBeNull();
    expect(headers.get('x-forwarded-host')).toBeNull();
    expect(headers.get('x-custom')).toBeNull();
    expect(headers.get('accept')).toBe('application/json');
  });

  it('keeps the path and the query string', async () => {
    const fetchMock = mockFetch();
    const request = new Request('http://localhost:3000/api/v1/products?q=ecran&page=2');

    await proxyToApi(request, API, fetchMock);

    expect(sent(fetchMock).url).toBe('http://localhost:4000/api/v1/products?q=ecran&page=2');
  });

  it.each([
    'http://localhost:3000/api/v2/products',
    'http://localhost:3000/api/v1/../admin',
    'http://localhost:3000/api/v1',
  ])('refuses %s without calling the API', async (url) => {
    const fetchMock = mockFetch();

    const response = await proxyToApi(new Request(url), API, fetchMock);

    expect(response.status).toBe(404);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('sends the JSON body of a POST as bytes', async () => {
    const fetchMock = mockFetch();
    const request = new Request('http://localhost:3000/api/v1/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'a@b.fr' }),
    });

    await proxyToApi(request, API, fetchMock);
    const call = sent(fetchMock);

    expect(call.method).toBe('POST');
    expect(call.headers.get('content-type')).toBe('application/json');
    if (!(call.body instanceof ArrayBuffer)) throw new Error('expected an ArrayBuffer body');
    expect(new TextDecoder().decode(call.body)).toBe('{"email":"a@b.fr"}');
  });

  it('sends no body for a GET or for an empty POST', async () => {
    const getMock = mockFetch();
    await proxyToApi(new Request('http://localhost:3000/api/v1/cart'), API, getMock);
    expect(sent(getMock).body).toBeUndefined();

    const postMock = mockFetch();
    const refresh = new Request('http://localhost:3000/api/v1/auth/refresh', { method: 'POST' });
    await proxyToApi(refresh, API, postMock);
    expect(sent(postMock).method).toBe('POST');
    expect(sent(postMock).body).toBeUndefined();
  });

  it('answers 413 when the declared body is too large', async () => {
    const fetchMock = mockFetch();
    const request = new Request('http://localhost:3000/api/v1/admin/products/1/images', {
      method: 'POST',
      headers: { 'content-length': String(MAX_BODY_BYTES + 1) },
      body: 'x',
    });

    const response = await proxyToApi(request, API, fetchMock);

    expect(response.status).toBe(413);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('proxyToApi: response side', () => {
  const request = () => new Request('http://localhost:3000/api/v1/products');

  it('relays the status and the JSON body', async () => {
    const fetchMock = mockFetch(() => okJson({ ok: true }, { status: 201 }));

    const response = await proxyToApi(request(), API, fetchMock);

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ ok: true });
  });

  it('keeps every Set-Cookie header separate', async () => {
    const fetchMock = mockFetch(() => {
      const headers = new Headers({ 'content-type': 'application/json' });
      headers.append('set-cookie', 'access_token=a; Path=/; HttpOnly; SameSite=Lax');
      headers.append('set-cookie', 'refresh_token=b; Path=/api/v1/auth; HttpOnly; SameSite=Lax');
      return new Response('{}', { status: 200, headers });
    });

    const response = await proxyToApi(request(), API, fetchMock);

    expect(response.headers.getSetCookie()).toEqual([
      'access_token=a; Path=/; HttpOnly; SameSite=Lax',
      'refresh_token=b; Path=/api/v1/auth; HttpOnly; SameSite=Lax',
    ]);
  });

  it('drops headers that describe bytes fetch already decoded', async () => {
    const fetchMock = mockFetch(
      () =>
        new Response('{}', {
          headers: {
            'content-type': 'application/json',
            'content-encoding': 'gzip',
            'content-length': '999',
            'x-request-id': 'req_1',
          },
        }),
    );

    const response = await proxyToApi(request(), API, fetchMock);

    expect(response.headers.get('content-encoding')).toBeNull();
    expect(response.headers.get('content-length')).toBeNull();
    expect(response.headers.get('content-type')).toBe('application/json');
    expect(response.headers.get('x-request-id')).toBe('req_1');
  });

  it('relays a 204 without a body', async () => {
    const fetchMock = mockFetch(() => new Response(null, { status: 204 }));

    const response = await proxyToApi(request(), API, fetchMock);

    expect(response.status).toBe(204);
    expect(response.body).toBeNull();
  });

  it('answers 502 when the API cannot be reached', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockRejectedValue(new TypeError('fetch failed'));

    const response = await proxyToApi(request(), API, fetchMock);

    expect(response.status).toBe(502);
    expect(await response.json()).toMatchObject({ code: 'UPSTREAM_UNAVAILABLE' });
  });

  it('answers 504 when the API takes too long', async () => {
    const timeout = new DOMException('The operation timed out', 'TimeoutError');
    const fetchMock = vi.fn<typeof fetch>().mockRejectedValue(timeout);

    const response = await proxyToApi(request(), API, fetchMock);

    expect(response.status).toBe(504);
    expect(await response.json()).toMatchObject({ code: 'UPSTREAM_TIMEOUT' });
  });
});
