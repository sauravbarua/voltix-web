import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/lib/api/errors';
import { findProduct, getProduct, getReviews } from './api';

const request = vi.hoisted(() => ({ apiRequest: vi.fn() }));

vi.mock('@/lib/api/request', () => request);
vi.mock('@/lib/env', () => ({ getEnv: () => ({ API_URL: 'http://api.test' }) }));
vi.mock('@/lib/api/errors', () => ({
  ApiError: class ApiError extends Error {
    constructor(readonly status: number) {
      super('api error');
    }
  },
}));

const FakeApiError = ApiError as unknown as new (status: number) => Error;
const OPTIONS = { baseUrl: 'http://api.test', next: { revalidate: 60 } };

beforeEach(() => {
  request.apiRequest.mockReset();
});

describe('product api', () => {
  it('asks for a product by slug', async () => {
    request.apiRequest.mockResolvedValue({});

    await getProduct('iphone 15');

    expect(request.apiRequest).toHaveBeenCalledWith(
      '/products/iphone%2015',
      expect.anything(),
      OPTIONS,
    );
  });

  it('asks for the reviews of a product with the query', async () => {
    request.apiRequest.mockResolvedValue({});

    await getReviews('iphone-15', { pageSize: '5', sort: 'newest' });

    expect(request.apiRequest).toHaveBeenCalledWith(
      '/products/iphone-15/reviews',
      expect.anything(),
      {
        ...OPTIONS,
        query: { pageSize: '5', sort: 'newest' },
      },
    );
  });

  it('turns a 404 into null', async () => {
    request.apiRequest.mockRejectedValue(new FakeApiError(404));

    await expect(findProduct('nope')).resolves.toBeNull();
  });
});
