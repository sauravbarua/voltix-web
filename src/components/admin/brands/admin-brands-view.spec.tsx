// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { AdminBrand } from '@/features/admin/brands/schemas';

import { AdminBrandsView } from './admin-brands-view';

const mocks = vi.hoisted(() => ({
  fetchBrands: vi.fn(),
  createBrand: vi.fn(),
  updateBrand: vi.fn(),
  deleteBrand: vi.fn(),
  uploadLogo: vi.fn(),
  removeLogo: vi.fn(),
  replace: vi.fn(),
}));

vi.mock('@/features/admin/brands/api', () => ({
  fetchBrands: mocks.fetchBrands,
  createBrand: mocks.createBrand,
  updateBrand: mocks.updateBrand,
  deleteBrand: mocks.deleteBrand,
  uploadLogo: mocks.uploadLogo,
  removeLogo: mocks.removeLogo,
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: mocks.replace }) }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const brand = (id: string, name: string): AdminBrand => ({
  id,
  name,
  slug: name.toLowerCase(),
  description: null,
  logo: null,
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('AdminBrandsView', () => {
  it('lists the brands and narrows them with the search', async () => {
    mocks.fetchBrands.mockResolvedValue([brand('1', 'Apple'), brand('2', 'Sony')]);
    render(<AdminBrandsView cloudName="demo" />);
    expect(await screen.findByRole('rowheader', { name: 'Apple' })).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Rechercher une marque'), { target: { value: 'son' } });
    expect(screen.queryByRole('rowheader', { name: 'Apple' })).toBeNull();
    expect(screen.getByRole('rowheader', { name: 'Sony' })).toBeTruthy();
  });

  it('shows the empty state and the form when there is no brand', async () => {
    mocks.fetchBrands.mockResolvedValue([]);
    render(<AdminBrandsView cloudName="demo" />);
    expect(await screen.findByText('Aucune marque')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Ajouter la marque' })).toBeTruthy();
  });

  it('asks for a name, then adds the brand to the list', async () => {
    mocks.fetchBrands.mockResolvedValue([brand('1', 'Apple')]);
    mocks.createBrand.mockResolvedValue(brand('2', 'Philips'));
    render(<AdminBrandsView cloudName="demo" />);
    await screen.findByRole('rowheader', { name: 'Apple' });

    fireEvent.click(screen.getByRole('button', { name: 'Ajouter la marque' }));
    expect(await screen.findByText('Le nom est obligatoire.')).toBeTruthy();
    expect(mocks.createBrand).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/Nom de la marque/), { target: { value: 'Philips' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter la marque' }));
    await waitFor(() => expect(mocks.createBrand).toHaveBeenCalledWith({ name: 'Philips' }));
    expect(await screen.findByRole('rowheader', { name: 'Philips' })).toBeTruthy();
  });

  it('says so when the name or slug is already taken', async () => {
    mocks.fetchBrands.mockResolvedValue([brand('1', 'Apple')]);
    mocks.createBrand.mockRejectedValue(
      Object.assign(new Error('dup'), { status: 409, code: 'CONFLICT' }),
    );
    render(<AdminBrandsView cloudName="demo" />);
    await screen.findByRole('rowheader', { name: 'Apple' });
    fireEvent.change(screen.getByLabelText(/Nom de la marque/), { target: { value: 'Apple' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter la marque' }));
    expect(await screen.findByText('Une marque porte déjà ce nom ou ce slug.')).toBeTruthy();
  });

  it('edits a brand in the same form', async () => {
    mocks.fetchBrands.mockResolvedValue([brand('1', 'Apple')]);
    mocks.updateBrand.mockResolvedValue(brand('1', 'Apple Inc'));
    render(<AdminBrandsView cloudName="demo" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Modifier Apple' }));
    fireEvent.change(screen.getByLabelText(/Nom de la marque/), { target: { value: 'Apple Inc' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer la marque' }));
    await waitFor(() =>
      expect(mocks.updateBrand).toHaveBeenCalledWith('1', {
        name: 'Apple Inc',
        slug: 'apple',
        description: null,
      }),
    );
    expect(await screen.findByRole('rowheader', { name: 'Apple Inc' })).toBeTruthy();
  });

  it('refuses to delete a brand that still has products', async () => {
    mocks.fetchBrands.mockResolvedValue([brand('1', 'Apple')]);
    mocks.deleteBrand.mockRejectedValue(
      Object.assign(new Error('used'), { status: 409, code: 'CONFLICT' }),
    );
    render(<AdminBrandsView cloudName="demo" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Supprimer Apple' }));
    fireEvent.click(screen.getByRole('button', { name: 'Supprimer' }));
    expect(await screen.findByText(/encore des produits/)).toBeTruthy();
    expect(screen.getByRole('rowheader', { name: 'Apple' })).toBeTruthy();
  });

  it('removes a deleted brand from the list', async () => {
    mocks.fetchBrands.mockResolvedValue([brand('1', 'Apple'), brand('2', 'Sony')]);
    mocks.deleteBrand.mockResolvedValue(undefined);
    render(<AdminBrandsView cloudName="demo" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Supprimer Sony' }));
    fireEvent.click(screen.getByRole('button', { name: 'Supprimer' }));
    await waitFor(() => expect(screen.queryByRole('rowheader', { name: 'Sony' })).toBeNull());
    expect(mocks.deleteBrand).toHaveBeenCalledWith('2');
  });

  it('offers a retry when the list cannot be loaded', async () => {
    mocks.fetchBrands
      .mockRejectedValueOnce(new Error('down'))
      .mockResolvedValueOnce([brand('1', 'Apple')]);
    render(<AdminBrandsView cloudName="demo" />);
    expect(await screen.findByText('Impossible de charger les marques')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
    expect(await screen.findByRole('rowheader', { name: 'Apple' })).toBeTruthy();
  });
});
