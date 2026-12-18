import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/lib/api/errors';
import { getNavCategories } from './nav';

const api = vi.hoisted(() => ({ getCategoryTree: vi.fn() }));

vi.mock('@/features/catalog/api', () => api);
vi.mock('@/lib/api/errors', () => ({
  ApiError: class ApiError extends Error {
    constructor(
      readonly status: number,
      readonly code = 'TEST',
    ) {
      super('api error');
    }
  },
}));

const FakeApiError = ApiError as unknown as new (status: number) => Error;

beforeEach(() => {
  api.getCategoryTree.mockReset();
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('getNavCategories', () => {
  it('keeps the name and slug of the top-level categories', async () => {
    api.getCategoryTree.mockResolvedValue({
      items: [
        {
          id: '1',
          name: 'Smartphones',
          slug: 'smartphones',
          productCount: 13,
          children: [{ id: '2', name: 'iPhone', slug: 'iphone', productCount: 5, children: [] }],
        },
      ],
    });

    await expect(getNavCategories()).resolves.toEqual([
      { name: 'Smartphones', slug: 'smartphones' },
    ]);
  });

  it('returns no categories when the API fails', async () => {
    api.getCategoryTree.mockRejectedValue(new FakeApiError(500));

    await expect(getNavCategories()).resolves.toEqual([]);
    expect(console.error).toHaveBeenCalledTimes(1);
  });

  it('rethrows an unexpected error', async () => {
    api.getCategoryTree.mockRejectedValue(new Error('boom'));

    await expect(getNavCategories()).rejects.toThrow('boom');
  });
});
