// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AdminProduct, AttributeDef } from '@/features/admin/products/schemas';
import { VariantsSection } from './variants-section';

const nav = vi.hoisted(() => ({ replace: vi.fn() }));
const api = vi.hoisted(() => ({ add: vi.fn(), update: vi.fn() }));

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: nav.replace }) }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/features/admin/products/api', () => ({
  addVariant: api.add,
  updateVariant: api.update,
}));

const AXES: AttributeDef[] = [
  {
    id: 'd3',
    key: 'color',
    label: 'Coloris',
    type: 'TEXT',
    scope: 'VARIANT',
    groupLabel: 'Général',
    unit: null,
    position: 3,
    enumValues: null,
  },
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
      attributes: { color: 'Noir' },
      swatches: { color: '#111418' },
    },
  ],
  images: [],
  publishedAt: null,
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-01T10:00:00.000Z',
};

const onProduct = vi.fn();
const field = (label: RegExp) => screen.getByLabelText(label) as HTMLInputElement;
const show = () => render(<VariantsSection product={PRODUCT} axes={AXES} onProduct={onProduct} />);

beforeEach(() => {
  onProduct.mockReset();
  api.add.mockReset().mockResolvedValue({ ...PRODUCT, name: 'after add' });
  api.update.mockReset().mockResolvedValue({ ...PRODUCT, name: 'after update' });
});
afterEach(cleanup);

describe('VariantsSection', () => {
  it('asks for the basics and for every axis before adding', () => {
    show();
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter une variante' }));
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter la variante' }));
    expect(screen.getByText('Le SKU est obligatoire.')).toBeTruthy();
    expect(screen.getByText('Renseignez Coloris.')).toBeTruthy();
    expect(screen.getByText('Corrigez les champs signalés.')).toBeTruthy();
    expect(api.add).not.toHaveBeenCalled();
  });

  it('adds a variant, hands the new product to the page and closes', async () => {
    show();
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter une variante' }));
    fireEvent.change(field(/^SKU/), { target: { value: 'GAL-2' } });
    fireEvent.change(field(/^Prix \(€\)/), { target: { value: '799' } });
    fireEvent.change(field(/^Coloris/), { target: { value: 'Bleu' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter la variante' }));
    await waitFor(() => expect(api.add).toHaveBeenCalledTimes(1));
    expect(api.add.mock.calls[0]).toEqual([
      'p1',
      {
        sku: 'GAL-2',
        priceCents: 79900,
        stock: 0,
        isActive: true,
        attributes: { color: 'Bleu' },
        swatches: {},
      },
    ]);
    await waitFor(() =>
      expect(onProduct).toHaveBeenCalledWith(expect.objectContaining({ name: 'after add' })),
    );
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('edits a variant with its values filled in, and leaves the stock to the Stock page', async () => {
    show();
    fireEvent.click(screen.getByRole('button', { name: 'Modifier la variante GAL-1' }));
    expect(field(/^SKU/).value).toBe('GAL-1');
    expect(field(/^Prix \(€\)/).value).toBe('729');
    expect(screen.queryByLabelText(/^Stock initial/)).toBeNull();
    fireEvent.change(field(/^Prix \(€\)/), { target: { value: '749' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    await waitFor(() => expect(api.update).toHaveBeenCalledTimes(1));
    expect(api.update.mock.calls[0]).toEqual([
      'v1',
      {
        sku: 'GAL-1',
        ean: null,
        priceCents: 74900,
        compareAtPriceCents: null,
        isActive: true,
        position: 0,
        attributes: { color: 'Noir' },
        swatches: { color: '#111418' },
      },
    ]);
    await waitFor(() =>
      expect(onProduct).toHaveBeenCalledWith(expect.objectContaining({ name: 'after update' })),
    );
  });

  it('keeps the dialog open and explains a duplicate SKU', async () => {
    api.add.mockRejectedValue(Object.assign(new Error('dup'), { status: 409, code: 'CONFLICT' }));
    show();
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter une variante' }));
    fireEvent.change(field(/^SKU/), { target: { value: 'GAL-1' } });
    fireEvent.change(field(/^Prix \(€\)/), { target: { value: '799' } });
    fireEvent.change(field(/^Coloris/), { target: { value: 'Bleu' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter la variante' }));
    expect(await screen.findByText('Un SKU ou un EAN existe déjà avec cette valeur.')).toBeTruthy();
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(onProduct).not.toHaveBeenCalled();
  });

  it('closes with Escape', () => {
    show();
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter une variante' }));
    expect(screen.getByRole('dialog')).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
