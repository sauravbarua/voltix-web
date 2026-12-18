import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/lib/api/errors';
import { findBrand, findCategory, getCategoryTree, getListing } from './api';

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

describe('catalog api', () => {
  it('asks for the listing with the query, the API address and a revalidation delay', async () => {
    request.apiRequest.mockResolvedValue({});

    await getListing({ pageSize: '24' });

    expect(request.apiRequest).toHaveBeenCalledWith('/products', expect.anything(), {
      ...OPTIONS,
      query: { pageSize: '24' },
    });
  });

  it('asks for the category tree', async () => {
    request.apiRequest.mockResolvedValue({ items: [] });

    await getCategoryTree();

    expect(request.apiRequest).toHaveBeenCalledWith('/categories/tree', expect.anything(), OPTIONS);
  });

  it('turns a 404 into null', async () => {
    request.apiRequest.mockRejectedValue(new FakeApiError(404));

    await expect(findCategory('nope')).resolves.toBeNull();
    expect(request.apiRequest).toHaveBeenCalledWith('/categories/nope', expect.anything(), OPTIONS);
  });

  it('rethrows any other failure', async () => {
    request.apiRequest.mockRejectedValue(new FakeApiError(500));

    await expect(findBrand('apple')).rejects.toThrow('api error');
  });
});
