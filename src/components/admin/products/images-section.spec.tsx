// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AdminProduct } from '@/features/admin/products/schemas';
import { ImagesSection } from './images-section';

const nav = vi.hoisted(() => ({ replace: vi.fn() }));
const api = vi.hoisted(() => ({ upload: vi.fn(), remove: vi.fn() }));

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: nav.replace }) }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/features/admin/products/api', () => ({
  uploadProductImage: api.upload,
  deleteProductImage: api.remove,
}));

const PRODUCT: AdminProduct = {
  id: 'p1',
  slug: 'galaxy-aria',
  name: 'Galaxy Aria',
  status: 'DRAFT',
  brand: { id: 'b1', name: 'Nova', slug: 'nova' },
  category: { id: 'c1', name: 'Smartphones', slug: 'smartphones' },
  shortDescription: 'Un smartphone',
  description: 'Une description',
  specs: {},
  variants: [
    {
      id: 'v1',
      sku: 'GAL-1',
      ean: null,
      priceCents: 72900,
      compareAtPriceCents: null,
      stockAvailable: 5,
      isActive: true,
      position: 0,
      attributes: {},
      swatches: {},
    },
  ],
  images: [
    {
      id: 'i1',
      publicId: 'voltix/products/p1/i1',
      alt: 'Vue de face',
      position: 0,
      variantId: null,
    },
  ],
  publishedAt: null,
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-01T10:00:00.000Z',
};

const onProduct = vi.fn();
const show = () => render(<ImagesSection product={PRODUCT} onProduct={onProduct} />);
const picker = () => screen.getByLabelText(/Déposez vos images/) as HTMLInputElement;
const png = (name = 'a.png') => new File(['x'], name, { type: 'image/png' });
const choose = (...files: File[]) => fireEvent.change(picker(), { target: { files } });

beforeEach(() => {
  onProduct.mockReset();
  nav.replace.mockReset();
  api.upload.mockReset().mockResolvedValue({
    id: 'i2',
    publicId: 'voltix/products/p1/i2',
    alt: 'Face avant',
    position: 1,
    variantId: null,
  });
  api.remove.mockReset().mockResolvedValue(undefined);
  Object.assign(URL, { createObjectURL: vi.fn(() => 'blob:preview'), revokeObjectURL: vi.fn() });
});
afterEach(cleanup);

describe('ImagesSection', () => {
  it('lists the saved images with their variant', () => {
    show();
    expect(screen.getByText('Vue de face')).toBeTruthy();
    expect(screen.getByText('Toutes les variantes')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Supprimer l’image 1' })).toBeTruthy();
  });

  it('refuses a wrong format and a file over 2 Mo', () => {
    show();
    choose(
      new File(['x'], 'a.gif', { type: 'image/gif' }),
      new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'big.png', { type: 'image/png' }),
    );
    expect(
      screen.getByText('a.gif : format non pris en charge (JPEG, PNG, WebP ou AVIF).'),
    ).toBeTruthy();
    expect(screen.getByText('big.png : dépasse 2 Mo.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Téléverser/ })).toBeNull();
  });

  it('asks for the alt text and sends nothing without it', () => {
    show();
    choose(png());
    fireEvent.click(screen.getByRole('button', { name: 'Téléverser l’image' }));
    expect(screen.getByText('Saisissez le texte alternatif.')).toBeTruthy();
    expect(api.upload).not.toHaveBeenCalled();
  });

  it('uploads with its alt text, adds it to the product and clears the staged file', async () => {
    show();
    choose(png());
    fireEvent.change(screen.getByLabelText(/^Texte alternatif/), {
      target: { value: 'Face avant' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Téléverser l’image' }));
    await waitFor(() => expect(api.upload).toHaveBeenCalledTimes(1));
    const [productId, form] = api.upload.mock.calls[0] as [string, FormData];
    expect(productId).toBe('p1');
    expect(JSON.parse(String(form.get('data')))).toEqual({ alt: 'Face avant' });
    await waitFor(() => expect(onProduct).toHaveBeenCalledTimes(1));
    expect((onProduct.mock.calls[0]?.[0] as AdminProduct).images).toHaveLength(2);
    await waitFor(() => expect(screen.queryByText('a.png')).toBeNull());
  });

  it('attaches the image to the chosen variant', async () => {
    show();
    choose(png());
    fireEvent.change(screen.getByLabelText(/^Texte alternatif/), { target: { value: 'Dos' } });
    fireEvent.change(screen.getByLabelText(/^Variante associée/), { target: { value: 'v1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Téléverser l’image' }));
    await waitFor(() => expect(api.upload).toHaveBeenCalledTimes(1));
    const form = (api.upload.mock.calls[0] as [string, FormData])[1];
    expect(JSON.parse(String(form.get('data')))).toEqual({ alt: 'Dos', variantId: 'v1' });
  });

  it('keeps the file and shows the reason when the upload fails', async () => {
    api.upload.mockRejectedValue(
      Object.assign(new Error('bad'), { status: 400, code: 'VALIDATION_ERROR' }),
    );
    show();
    choose(png());
    fireEvent.change(screen.getByLabelText(/^Texte alternatif/), {
      target: { value: 'Face avant' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Téléverser l’image' }));
    expect(
      await screen.findByText('Image refusée : JPEG, PNG, WebP ou AVIF, 2 Mo au maximum.'),
    ).toBeTruthy();
    expect(screen.getByText('a.png')).toBeTruthy();
    expect(onProduct).not.toHaveBeenCalled();
  });

  it('deletes an image after confirmation', async () => {
    show();
    fireEvent.click(screen.getByRole('button', { name: 'Supprimer l’image 1' }));
    fireEvent.click(screen.getByRole('button', { name: 'Supprimer' }));
    await waitFor(() => expect(api.remove).toHaveBeenCalledWith('i1'));
    await waitFor(() => expect(onProduct).toHaveBeenCalledTimes(1));
    expect((onProduct.mock.calls[0]?.[0] as AdminProduct).images).toHaveLength(0);
  });
});
