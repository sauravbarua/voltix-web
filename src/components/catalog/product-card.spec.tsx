// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { makeProduct } from '@/features/catalog/fixtures';
import { ProductCard } from './product-card';

const cloud = vi.hoisted(() => ({ enabled: true }));

vi.mock('@/lib/cloudinary', () => ({
  imageUrl: (publicId: string, width: number): string | undefined =>
    cloud.enabled ? `https://img.test/${width}/${publicId}` : undefined,
}));

beforeEach(() => {
  cloud.enabled = true;
});

describe('ProductCard', () => {
  it('links the title to the product page and the brand to the brand page', () => {
    render(<ProductCard product={makeProduct()} />);

    expect(screen.getByRole('link', { name: 'LG UltraGear 27GR95QE' })).toHaveAttribute(
      'href',
      '/produits/lg-ultragear-27gr95qe',
    );
    expect(screen.getByRole('link', { name: 'LG' })).toHaveAttribute('href', '/marques/lg');
  });

  it('shows the price, the old price and the reduction badge', () => {
    render(<ProductCard product={makeProduct()} />);

    expect(screen.getByText('699,00 €')).toBeInTheDocument();
    expect(screen.getByText('999,00 €')).toBeInTheDocument();
    expect(screen.getByText('\u221230 %')).toBeInTheDocument();
  });

  it('offers "Choisir une option" when the product has several prices', () => {
    render(<ProductCard product={makeProduct({ hasMultiplePrices: true })} />);

    expect(screen.getByRole('link', { name: 'Choisir une option' })).toHaveAttribute(
      'href',
      '/produits/lg-ultragear-27gr95qe',
    );
    expect(screen.getByText('À partir de')).toBeInTheDocument();
  });

  it('offers "Voir le produit" when the price is unique', () => {
    render(<ProductCard product={makeProduct()} />);

    expect(screen.getByRole('link', { name: 'Voir le produit' })).toBeInTheDocument();
  });

  it('disables the action when the product is out of stock', () => {
    render(<ProductCard product={makeProduct({ availability: 'OUT_OF_STOCK' })} />);

    expect(screen.getByRole('button', { name: 'Indisponible' })).toBeDisabled();
    expect(screen.getByText('Rupture de stock')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Voir le produit' })).not.toBeInTheDocument();
  });

  it('shows how many items are left when stock is low', () => {
    render(
      <ProductCard product={makeProduct({ availability: 'LOW_STOCK', lowStockQuantity: 3 })} />,
    );

    expect(screen.getByText('Stock faible : plus que 3')).toBeInTheDocument();
  });

  it('shows the product image from Cloudinary', () => {
    render(<ProductCard product={makeProduct()} />);

    expect(screen.getByAltText('LG UltraGear 27GR95QE')).toHaveAttribute(
      'src',
      expect.stringContaining('https://img.test/640/voltix/products/'),
    );
  });

  it('shows a placeholder when the product has no image', () => {
    render(<ProductCard product={makeProduct({ image: null })} />);

    expect(
      screen.getByRole('img', { name: 'LG UltraGear 27GR95QE', hidden: true }),
    ).toBeInTheDocument();
  });

  it('shows a placeholder when no Cloudinary cloud is configured', () => {
    cloud.enabled = false;
    render(<ProductCard product={makeProduct()} />);

    expect(screen.queryByAltText('LG UltraGear 27GR95QE')).not.toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: 'LG UltraGear 27GR95QE', hidden: true }),
    ).toBeInTheDocument();
  });

  it('tags new products', () => {
    render(<ProductCard product={makeProduct({ badges: ['NEW'], compareAtFromCents: null })} />);

    expect(screen.getByText('Nouveau')).toBeInTheDocument();
    expect(screen.queryByText(/\u2212/)).not.toBeInTheDocument();
  });
});
