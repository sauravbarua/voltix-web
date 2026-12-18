// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { BrandSummary } from '@/features/catalog/schemas';
import { BrandRow } from './brand-row';

const brands: BrandSummary[] = [
  { id: 'b1', name: 'Apple', slug: 'apple', description: null, logo: null, productCount: 21 },
  { id: 'b2', name: 'LG', slug: 'lg', description: null, logo: null, productCount: 9 },
];

describe('BrandRow', () => {
  it('links every brand to its page', () => {
    render(<BrandRow brands={brands} />);

    expect(screen.getByRole('link', { name: 'Marque Apple' })).toHaveAttribute(
      'href',
      '/marques/apple',
    );
    expect(screen.getByRole('link', { name: 'Marque LG' })).toHaveAttribute('href', '/marques/lg');
  });

  it('links to the list of all brands', () => {
    render(<BrandRow brands={brands} />);

    expect(screen.getByRole('link', { name: /Toutes les marques/ })).toHaveAttribute(
      'href',
      '/marques',
    );
  });

  it('shows an empty state without brands', () => {
    render(<BrandRow brands={[]} />);

    expect(screen.getByText('Aucune marque pour le moment')).toBeInTheDocument();
  });
});
