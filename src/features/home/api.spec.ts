import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { makeProduct } from '@/features/catalog/fixtures';
import { getHome, HOME_REVALIDATE_SECONDS } from './api';

const payload = {
  categories: [{ id: 'c1', name: 'Audio', slug: 'audio', image: null, productCount: 8 }],
  deals: [makeProduct()],
  newArrivals: [],
  topBrands: [
    { id: 'b1', name: 'LG', slug: 'lg', description: null, logo: null, productCount: 21 },
  ],
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

describe('getHome', () => {
  beforeEach(() => {
    vi.stubEnv('API_URL', 'http://api.test:4000');
    vi.stubEnv('SITE_URL', 'http://site.test');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('asks the API directly and lets Next cache the answer for a minute', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(json(payload));

    const home = await getHome();

    expect(home.deals).toHaveLength(1);
    const call = fetchMock.mock.calls[0];
    expect(call?.[0]).toBe('http://api.test:4000/api/v1/home');
    expect(call?.[1]).toMatchObject({
      method: 'GET',
      next: { revalidate: HOME_REVALIDATE_SECONDS },
    });
  });

  it('turns an API failure into an ApiError', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      json({ statusCode: 503, code: 'UNAVAILABLE', message: 'Down' }, 503),
    );

    await expect(getHome()).rejects.toMatchObject({
      name: 'ApiError',
      status: 503,
      code: 'UNAVAILABLE',
    });
  });

  it('rejects an answer that does not match the schema', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(json({ categories: [] }));

    await expect(getHome()).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
  });
});
