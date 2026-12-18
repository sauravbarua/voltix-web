// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { ProductCardData } from '@/features/catalog/schemas';
import type { Compare } from '@/features/compare/schemas';
import { replaceCompare } from '@/features/compare/store';

import { CompareView } from './compare-view';

const mocks = vi.hoisted(() => ({ fetchCompare: vi.fn() }));
vi.mock('@/features/compare/api', () => ({ fetchCompare: mocks.fetchCompare }));

const card = (slug: string, name: string): ProductCardData => ({
  id: slug,
  slug,
  name,
  brand: { id: 'b1', name: 'Samsung', slug: 'samsung' },
  image: null,
  priceFromCents: 74900,
  compareAtFromCents: null,
  hasMultiplePrices: false,
  rating: { average: 4.5, count: 10 },
  availability: 'IN_STOCK',
  lowStockQuantity: null,
  keySpecs: [],
  badges: [],
});

const data: Compare = {
  category: { id: 'c1', name: 'Smartphones', slug: 'smartphones' },
  products: [card('galaxy-s24', 'Galaxy S24'), card('galaxy-s23', 'Galaxy S23')],
  rows: [
    {
      key: 'ram',
      label: 'Mémoire vive',
      groupLabel: 'Performances',
      unit: 'Go',
      values: ['8 Go', '6 Go'],
      allEqual: false,
    },
    {
      key: 'usb',
      label: 'Port de charge',
      groupLabel: 'Connectique',
      unit: null,
      values: ['USB-C', 'USB-C'],
      allEqual: true,
    },
  ],
};

beforeEach(() => {
  window.localStorage.clear();
  replaceCompare([]);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('CompareView', () => {
  it('invites to pick products when nothing is selected', async () => {
    render(<CompareView cloudName="demo" />);
    expect(await screen.findByText('Aucun produit à comparer')).toBeTruthy();
    expect(mocks.fetchCompare).not.toHaveBeenCalled();
  });

  it('asks for a second product when only one is selected', async () => {
    replaceCompare([{ slug: 'galaxy-s24', name: 'Galaxy S24' }]);
    render(<CompareView cloudName="demo" />);
    expect(await screen.findByText('Ajoutez un deuxième produit')).toBeTruthy();
    expect(mocks.fetchCompare).not.toHaveBeenCalled();
  });

  it('shows the table and hides the common rows on request', async () => {
    replaceCompare([
      { slug: 'galaxy-s24', name: 'Galaxy S24' },
      { slug: 'galaxy-s23', name: 'Galaxy S23' },
    ]);
    mocks.fetchCompare.mockResolvedValue(data);
    render(<CompareView cloudName="demo" />);
    expect(await screen.findByText('Mémoire vive')).toBeTruthy();
    expect(mocks.fetchCompare.mock.calls[0]?.[0]).toEqual(['galaxy-s24', 'galaxy-s23']);
    expect(screen.getByText('Port de charge')).toBeTruthy();
    fireEvent.click(screen.getByRole('switch', { name: 'Masquer les points communs' }));
    expect(screen.queryByText('Port de charge')).toBeNull();
    expect(screen.getByText('Mémoire vive')).toBeTruthy();
  });

  it('explains that the products must share a category', async () => {
    replaceCompare([
      { slug: 'galaxy-s24', name: 'Galaxy S24' },
      { slug: 'machine', name: 'Lave-linge' },
    ]);
    mocks.fetchCompare.mockRejectedValue(
      Object.assign(new Error('mixed'), { status: 400, code: 'VALIDATION_ERROR' }),
    );
    render(<CompareView cloudName="demo" />);
    expect(await screen.findByText('Comparez des produits de la même catégorie.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Retirer Lave-linge de la comparaison' }));
    await waitFor(() => expect(screen.getByText('Ajoutez un deuxième produit')).toBeTruthy());
  });
});
