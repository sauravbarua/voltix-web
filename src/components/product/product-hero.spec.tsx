// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { makeDetail } from '@/features/catalog/product-fixtures';
import { ProductHero } from './product-hero';

vi.mock('@/lib/cloudinary', () => ({ imageUrl: () => undefined, buildImageUrl: () => undefined }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));

describe('ProductHero', () => {
  it('shows the default variant', () => {
    render(<ProductHero detail={makeDetail()} imageUrls={{}} />);

    expect(screen.getByRole('heading', { level: 1, name: 'iPhone 15' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Noir' })).toBeChecked();
    expect(screen.getByRole('radio', { name: /128 Go/ })).toBeChecked();
    expect(screen.getAllByText(/819,00/).length).toBeGreaterThan(0);
  });

  it('changes the price when another colour is picked', () => {
    render(<ProductHero detail={makeDetail()} imageUrls={{}} />);

    fireEvent.click(screen.getByRole('radio', { name: 'Bleu' }));

    expect(screen.getByRole('radio', { name: 'Bleu' })).toBeChecked();
    expect(screen.getAllByText(/829,00/).length).toBeGreaterThan(0);
  });

  it('jumps to an existing combination and keeps add to cart disabled', () => {
    render(<ProductHero detail={makeDetail()} imageUrls={{}} />);

    fireEvent.click(screen.getByRole('radio', { name: 'Bleu' }));
    fireEvent.click(screen.getByRole('radio', { name: /256 Go/ }));

    expect(screen.getByRole('radio', { name: /^Noir/ })).toBeChecked();
    for (const button of screen.getAllByRole('button', {
      name: /Ajouter au panier|Indisponible/,
    })) {
      expect(button).toBeDisabled();
    }
  });
});
