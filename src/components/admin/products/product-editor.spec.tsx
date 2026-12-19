// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AdminProduct, AttributeDef } from '@/features/admin/products/schemas';
import { ProductEditor } from './product-editor';

const nav = vi.hoisted(() => ({ replace: vi.fn(), push: vi.fn() }));
const api = vi.hoisted(() => ({
  get: vi.fn(),
  brands: vi.fn(),
  categories: vi.fn(),
  attributes: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  status: vi.fn(),
}));

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: nav.replace, push: nav.push }) }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/features/admin/products/api', () => ({
  getAdminProduct: api.get,
  listAdminBrandOptions: api.brands,
  listAdminCategoryOptions: api.categories,
  listCategoryAttributes: api.attributes,
  createProduct: api.create,
  updateProduct: api.update,
  setProductStatus: api.status,
}));

const def = (
  patch: Partial<AttributeDef> & Pick<AttributeDef, 'id' | 'key' | 'label' | 'type' | 'scope'>,
): AttributeDef => ({
  groupLabel: 'Général',
  unit: null,
  position: 1,
  enumValues: null,
  ...patch,
});

const DEFS: AttributeDef[] = [
  def({
    id: 'd1',
    key: 'screen_in',
    label: 'Diagonale',
    type: 'NUMBER',
    scope: 'PRODUCT',
    unit: 'pouces',
  }),
  def({
    id: 'd2',
    key: 'tech',
    label: 'Technologie',
    type: 'ENUM',
    scope: 'PRODUCT',
    position: 2,
    enumValues: ['OLED', 'LCD'],
  }),
  def({ id: 'd3', key: 'color', label: 'Coloris', type: 'TEXT', scope: 'VARIANT', position: 3 }),
];

const PRODUCT: AdminProduct = {
  id: 'p1',
  slug: 'galaxy-aria',
  name: 'Galaxy Aria',
  status: 'DRAFT',
  brand: { id: 'b1', name: 'Nova', slug: 'nova' },
  category: { id: 'c1', name: 'Smartphones', slug: 'smartphones' },
  shortDescription: 'Un smartphone',
  description: 'Une description',
  specs: { screen_in: 6.1, tech: 'OLED' },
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
      attributes: { color: 'Noir' },
      swatches: { color: '#111418' },
    },
  ],
  images: [],
  publishedAt: null,
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-01T10:00:00.000Z',
};

const field = (label: RegExp) => screen.getByLabelText(label) as HTMLInputElement;

beforeEach(() => {
  nav.replace.mockReset();
  api.get.mockReset().mockResolvedValue(PRODUCT);
  api.brands.mockReset().mockResolvedValue([
    { id: 'b1', name: 'Nova' },
    { id: 'b2', name: 'Sonia' },
  ]);
  api.categories.mockReset().mockResolvedValue([
    { id: 'c0', parentId: null, name: 'Téléphonie' },
    { id: 'c1', parentId: 'c0', name: 'Smartphones' },
  ]);
  api.attributes.mockReset().mockResolvedValue(DEFS);
  api.create.mockReset().mockResolvedValue({ ...PRODUCT, id: 'new-id' });
  api.update.mockReset().mockResolvedValue({ ...PRODUCT, name: 'Galaxy Aria 2' });
  api.status.mockReset().mockResolvedValue({ ...PRODUCT, status: 'ACTIVE' });
});
afterEach(cleanup);

describe('ProductEditor, new product', () => {
  it('creates a product with its first variant, then opens it', async () => {
    render(<ProductEditor productId={null} />);
    await screen.findByRole('option', { name: 'Nova' });
    fireEvent.change(field(/^Nom du produit/), { target: { value: 'Galaxy Aria' } });
    fireEvent.change(field(/^Marque/), { target: { value: 'b1' } });
    await screen.findByRole('option', { name: 'Téléphonie › Smartphones' });
    fireEvent.change(field(/^Catégorie/), { target: { value: 'c1' } });
    await screen.findByLabelText(/^Diagonale/);
    fireEvent.change(field(/^Diagonale/), { target: { value: '6,1' } });
    fireEvent.change(field(/^Description courte/), { target: { value: 'Un smartphone' } });
    fireEvent.change(field(/^Description \*$/), { target: { value: 'Une description' } });
    fireEvent.change(field(/^SKU/), { target: { value: 'GAL-1' } });
    fireEvent.change(field(/^Prix \(€\)/), { target: { value: '729' } });
    fireEvent.change(field(/^Stock initial/), { target: { value: '5' } });
    fireEvent.change(field(/^Coloris/), { target: { value: 'Noir' } });
    fireEvent.change(field(/^Pastille de couleur/), { target: { value: '#111418' } });
    fireEvent.click(screen.getByRole('button', { name: 'Créer le produit' }));

    await waitFor(() => expect(api.create).toHaveBeenCalledTimes(1));
    expect(api.create.mock.calls[0]?.[0]).toEqual({
      brandId: 'b1',
      categoryId: 'c1',
      name: 'Galaxy Aria',
      shortDescription: 'Un smartphone',
      description: 'Une description',
      specs: { screen_in: 6.1 },
      variants: [
        {
          sku: 'GAL-1',
          priceCents: 72900,
          stock: 5,
          isActive: true,
          attributes: { color: 'Noir' },
          swatches: { color: '#111418' },
        },
      ],
    });
    await waitFor(() => expect(nav.replace).toHaveBeenCalledWith('/admin/produits/new-id'));
  });

  it('lists what is missing and sends nothing', async () => {
    render(<ProductEditor productId={null} />);
    await screen.findByRole('option', { name: 'Nova' });
    fireEvent.click(screen.getByRole('button', { name: 'Créer le produit' }));
    expect(
      await screen.findByText('7 champs sont à corriger avant l’enregistrement.'),
    ).toBeTruthy();
    expect(screen.getByText('Saisissez le nom du produit.')).toBeTruthy();
    expect(screen.getByText('Choisissez une catégorie.')).toBeTruthy();
    expect(api.create).not.toHaveBeenCalled();
  });
});

describe('ProductEditor, existing product', () => {
  it('shows the product, its specs and its variants', async () => {
    render(<ProductEditor productId="p1" />);
    expect(await screen.findByDisplayValue('Galaxy Aria')).toBeTruthy();
    await screen.findByLabelText(/^Diagonale/);
    expect(field(/^Diagonale/).value).toBe('6,1');
    expect(field(/^Catégorie/).value).toBe('Smartphones');
    expect(field(/^Catégorie/).readOnly).toBe(true);
    expect(screen.getByRole('rowheader', { name: 'GAL-1' })).toBeTruthy();
    expect(screen.queryByText('Modifications non enregistrées')).toBeNull();
  });

  it('saves the changes, specs included, and sends the slug only when it changed', async () => {
    render(<ProductEditor productId="p1" />);
    await screen.findByLabelText(/^Diagonale/);
    fireEvent.change(field(/^Nom du produit/), { target: { value: 'Galaxy Aria 2' } });
    expect(screen.getByText('Modifications non enregistrées')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    await waitFor(() => expect(api.update).toHaveBeenCalledTimes(1));
    expect(api.update.mock.calls[0]).toEqual([
      'p1',
      {
        name: 'Galaxy Aria 2',
        brandId: 'b1',
        shortDescription: 'Un smartphone',
        description: 'Une description',
        specs: { screen_in: 6.1, tech: 'OLED' },
      },
    ]);
    await waitFor(() => expect(screen.queryByText('Modifications non enregistrées')).toBeNull());
  });

  it('puts a draft online', async () => {
    render(<ProductEditor productId="p1" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Passer en Actif' }));
    await waitFor(() => expect(api.status).toHaveBeenCalledWith('p1', 'ACTIVE'));
    expect(await screen.findByRole('link', { name: 'Voir sur la boutique' })).toBeTruthy();
  });

  it('archives an active product after a confirmation', async () => {
    api.get.mockResolvedValue({ ...PRODUCT, status: 'ACTIVE' });
    api.status.mockResolvedValue({ ...PRODUCT, status: 'ARCHIVED' });
    render(<ProductEditor productId="p1" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Archiver' }));
    await screen.findByText(/ne sera plus visible/);
    const buttons = screen.getAllByRole('button', { name: 'Archiver' });
    fireEvent.click(buttons[buttons.length - 1] as HTMLElement);
    await waitFor(() => expect(api.status).toHaveBeenCalledWith('p1', 'ARCHIVED'));
    expect(await screen.findByRole('button', { name: 'Réactiver' })).toBeTruthy();
  });

  it('says so when the product does not exist', async () => {
    api.get.mockRejectedValue(Object.assign(new Error('not found'), { status: 404 }));
    render(<ProductEditor productId="p1" />);
    expect(await screen.findByText('Produit introuvable')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Retour aux produits' }).getAttribute('href')).toBe(
      '/admin/produits',
    );
  });
});
