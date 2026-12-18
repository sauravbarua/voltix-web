// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { makeProduct } from '@/features/catalog/fixtures';
import { ApiError } from '@/lib/api/errors';
import { HomeSections } from './home-sections';

const api = vi.hoisted(() => ({ getHome: vi.fn(), getListing: vi.fn() }));

vi.mock('@/features/home/api', () => ({ getHome: api.getHome }));
vi.mock('@/features/catalog/api', () => ({ getListing: api.getListing }));
vi.mock('next/server', () => ({ connection: () => Promise.resolve() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock('@/lib/cloudinary', () => ({
  imageUrl: () => undefined,
  buildImageUrl: () => undefined,
}));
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

const home = {
  categories: [
    { id: 'c1', name: 'Smartphones', slug: 'smartphones', image: null, productCount: 13 },
  ],
  deals: [makeProduct({ id: 'd1', slug: 'd1', name: 'Offre du jour' })],
  newArrivals: [makeProduct({ id: 'n1', slug: 'n1', name: 'Nouveau produit' })],
  topBrands: [
    { id: 'b1', name: 'Apple', slug: 'apple', description: null, logo: null, productCount: 21 },
  ],
};

beforeEach(() => {
  api.getHome.mockReset();
  api.getHome.mockResolvedValue(home);
  api.getListing.mockReset();
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('HomeSections', () => {
  it('adds the top-rated row, asking for the best rated products', async () => {
    api.getListing.mockResolvedValue({
      items: [makeProduct({ id: 't1', slug: 't1', name: 'Très bien noté' })],
    });

    render(await HomeSections());

    expect(screen.getByText('Les mieux notés')).toBeTruthy();
    expect(screen.getByText('Très bien noté')).toBeTruthy();
    expect(api.getListing).toHaveBeenCalledWith({
      sort: 'rating_desc',
      minRating: '4',
      pageSize: '8',
    });
  });

  it('leaves the row out when its request fails, and keeps the rest', async () => {
    api.getListing.mockRejectedValue(new FakeApiError(500));

    render(await HomeSections());

    expect(screen.queryByText('Les mieux notés')).toBeNull();
    expect(screen.getByText('Nouveau produit')).toBeTruthy();
  });

  it('shows the error panel when the home request fails', async () => {
    api.getHome.mockRejectedValue(new FakeApiError(503));
    api.getListing.mockResolvedValue({ items: [] });

    render(await HomeSections());

    expect(screen.getByRole('alert').textContent).toContain('Impossible de charger les produits');
  });
});
