// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProductGallery } from './product-gallery';

vi.mock('next/image', () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}));

const IMAGES = [
  { id: 'i1', publicId: 'a', alt: 'Face' },
  { id: 'i2', publicId: 'b', alt: 'Dos' },
];
const URLS = {
  a: { main: 'https://img.test/a.jpg', thumb: 'https://img.test/a-t.jpg' },
  b: { main: 'https://img.test/b.jpg', thumb: 'https://img.test/b-t.jpg' },
};

describe('ProductGallery', () => {
  it('shows the first image and switches with the thumbnails', () => {
    render(<ProductGallery images={IMAGES} imageUrls={URLS} name="iPhone 15" />);

    expect(screen.getByRole('img', { name: 'Face' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Voir l’image 2 sur 2' }));

    expect(screen.getByRole('img', { name: 'Dos' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Voir l’image 2 sur 2' })).toHaveAttribute(
      'aria-current',
      'true',
    );
  });

  it('shows a placeholder when there is no URL', () => {
    render(<ProductGallery images={IMAGES} imageUrls={{}} name="iPhone 15" />);

    expect(screen.getByRole('img', { name: 'iPhone 15, vue principale' })).toBeInTheDocument();
  });
});
