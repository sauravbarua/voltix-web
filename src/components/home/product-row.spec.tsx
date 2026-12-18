// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { makeProduct } from '@/features/catalog/fixtures';
import { ProductRow } from './product-row';

vi.mock('@/lib/cloudinary', () => ({
  imageUrl: (publicId: string, width: number): string => `https://img.test/${width}/${publicId}`,
}));

describe('ProductRow', () => {
  it('shows the title, the see-all link and one card per product', () => {
    render(
      <ProductRow
        id="h-new"
        title="Nouveautés"
        href="/recherche?sort=newest"
        products={[
          makeProduct({ id: 'p1' }),
          makeProduct({ id: 'p2', slug: 'autre', name: 'Autre' }),
        ]}
      />,
    );

    expect(screen.getByRole('heading', { level: 2, name: 'Nouveautés' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Tout voir/ })).toHaveAttribute(
      'href',
      '/recherche?sort=newest',
    );
    expect(screen.getAllByRole('article')).toHaveLength(2);
  });

  it('shows an empty state instead of cards when there is no product', () => {
    render(
      <ProductRow id="h-promo" title="Promotions" href="/recherche?onSale=true" products={[]} />,
    );

    expect(screen.getByText('Aucun produit pour le moment')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voir tout le catalogue' })).toHaveAttribute(
      'href',
      '/recherche',
    );
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });

  it('keeps the see-all link when the row is empty', () => {
    render(
      <ProductRow id="h-promo" title="Promotions" href="/recherche?onSale=true" products={[]} />,
    );

    expect(screen.getByRole('link', { name: /Tout voir/ })).toHaveAttribute(
      'href',
      '/recherche?onSale=true',
    );
  });
});
