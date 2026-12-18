// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { CategorySummary } from '@/features/catalog/schemas';
import { CategoryTiles } from './category-tiles';

const categories: CategorySummary[] = [
  { id: 'c1', name: 'Smartphones', slug: 'smartphones', image: null, productCount: 13 },
  { id: 'c2', name: 'Audio', slug: 'audio', image: null, productCount: 1 },
  { id: 'c3', name: 'Inconnue', slug: 'sans-icone', image: null, productCount: 4 },
];

describe('CategoryTiles', () => {
  it('links every category to its page, with its product count', () => {
    render(<CategoryTiles categories={categories} />);

    expect(screen.getByRole('link', { name: /Smartphones/ })).toHaveAttribute(
      'href',
      '/categories/smartphones',
    );
    expect(screen.getByText('13 produits')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Inconnue/ })).toHaveAttribute(
      'href',
      '/categories/sans-icone',
    );
  });

  it('uses the singular for one product', () => {
    render(<CategoryTiles categories={categories} />);

    expect(screen.getByText('1 produit')).toBeInTheDocument();
  });

  it('renders nothing without categories', () => {
    const { container } = render(<CategoryTiles categories={[]} />);

    expect(container).toBeEmptyDOMElement();
  });
});
