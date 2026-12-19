// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { AdminAttribute, AdminCategory } from '@/features/admin/categories/schemas';

import { AdminCategoriesView } from './admin-categories-view';

const mocks = vi.hoisted(() => ({
  fetchCategories: vi.fn(),
  createCategory: vi.fn(),
  updateCategory: vi.fn(),
  deleteCategory: vi.fn(),
  uploadCategoryImage: vi.fn(),
  removeCategoryImage: vi.fn(),
  fetchAttributes: vi.fn(),
  createAttribute: vi.fn(),
  updateAttribute: vi.fn(),
  deleteAttribute: vi.fn(),
  replace: vi.fn(),
}));

vi.mock('@/features/admin/categories/api', () => ({
  fetchCategories: mocks.fetchCategories,
  createCategory: mocks.createCategory,
  updateCategory: mocks.updateCategory,
  deleteCategory: mocks.deleteCategory,
  uploadCategoryImage: mocks.uploadCategoryImage,
  removeCategoryImage: mocks.removeCategoryImage,
  fetchAttributes: mocks.fetchAttributes,
  createAttribute: mocks.createAttribute,
  updateAttribute: mocks.updateAttribute,
  deleteAttribute: mocks.deleteAttribute,
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: mocks.replace }) }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const category = (
  id: string,
  name: string,
  parentId: string | null,
  position = 0,
): AdminCategory => ({
  id,
  parentId,
  name,
  slug: id,
  description: null,
  image: null,
  position,
  isActive: true,
});

const attribute: AdminAttribute = {
  id: 'a1',
  categoryId: 'smart',
  key: 'ecran_pouces',
  label: 'Diagonale d’écran',
  type: 'NUMBER',
  scope: 'PRODUCT',
  groupLabel: 'Écran',
  unit: 'pouces',
  isFilterable: true,
  isComparable: false,
  isHighlight: false,
  position: 1,
  enumValues: null,
};

const tree = [
  category('phone', 'Téléphonie', null, 0),
  category('tv', 'TV et son', null, 1),
  category('smart', 'Smartphones', 'phone', 0),
];

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('AdminCategoriesView', () => {
  it('shows the tree and no move up for the first category', async () => {
    mocks.fetchCategories.mockResolvedValue(tree);
    render(<AdminCategoriesView />);
    expect(await screen.findByRole('button', { name: 'Smartphones' })).toBeTruthy();
    const up = screen.getByRole('button', { name: 'Monter Téléphonie' });
    expect(up.hasAttribute('disabled')).toBe(true);
    expect(
      screen.getByRole('button', { name: 'Ajouter une sous-catégorie à Smartphones' }),
    ).toBeTruthy();
  });

  it('shows the empty state with a way to create the first category', async () => {
    mocks.fetchCategories.mockResolvedValue([]);
    render(<AdminCategoriesView />);
    expect(await screen.findByText('Aucune catégorie')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Nouvelle catégorie' })).toBeTruthy();
  });

  it('asks for a name, then creates the category', async () => {
    mocks.fetchCategories.mockResolvedValue(tree);
    mocks.createCategory.mockResolvedValue(category('gamer', 'Casques gamer', null, 5));
    render(<AdminCategoriesView />);
    fireEvent.click(await screen.findByRole('button', { name: 'Nouvelle catégorie' }));
    fireEvent.click(screen.getByRole('button', { name: 'Créer la catégorie' }));
    expect(await screen.findByText('Le nom est obligatoire.')).toBeTruthy();
    expect(mocks.createCategory).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/^Nom/), { target: { value: 'Casques gamer' } });
    fireEvent.click(screen.getByRole('button', { name: 'Créer la catégorie' }));
    await waitFor(() =>
      expect(mocks.createCategory).toHaveBeenCalledWith({ name: 'Casques gamer' }),
    );
    expect(await screen.findByRole('button', { name: 'Casques gamer' })).toBeTruthy();
  });

  it('moves a category down by swapping positions with its sibling', async () => {
    mocks.fetchCategories.mockResolvedValue(tree);
    mocks.updateCategory.mockImplementation((id: string, input: { position: number }) =>
      Promise.resolve(
        category(id, id === 'phone' ? 'Téléphonie' : 'TV et son', null, input.position),
      ),
    );
    render(<AdminCategoriesView />);
    fireEvent.click(await screen.findByRole('button', { name: 'Descendre Téléphonie' }));
    await waitFor(() => expect(mocks.updateCategory).toHaveBeenCalledTimes(2));
    expect(mocks.updateCategory).toHaveBeenCalledWith('phone', { position: 1 });
    expect(mocks.updateCategory).toHaveBeenCalledWith('tv', { position: 0 });
  });

  it('refuses to delete a category that still has content', async () => {
    mocks.fetchCategories.mockResolvedValue(tree);
    mocks.deleteCategory.mockRejectedValue(
      Object.assign(new Error('used'), { status: 409, code: 'CONFLICT' }),
    );
    render(<AdminCategoriesView />);
    fireEvent.click(await screen.findByRole('button', { name: 'Supprimer TV et son' }));
    fireEvent.click(screen.getByRole('button', { name: 'Supprimer' }));
    expect(await screen.findByText(/encore des sous-catégories ou des produits/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'TV et son' })).toBeTruthy();
  });

  it('explains that a category with children has no definitions', async () => {
    mocks.fetchCategories.mockResolvedValue(tree);
    render(<AdminCategoriesView />);
    fireEvent.click(await screen.findByRole('button', { name: 'Téléphonie' }));
    expect(screen.getByText(/catégories finales/)).toBeTruthy();
    expect(mocks.fetchAttributes).not.toHaveBeenCalled();
  });

  it('lists the definitions of a final category and checks a new one', async () => {
    mocks.fetchCategories.mockResolvedValue(tree);
    mocks.fetchAttributes.mockResolvedValue([attribute]);
    render(<AdminCategoriesView />);
    fireEvent.click(await screen.findByRole('button', { name: 'Smartphones' }));
    expect(await screen.findByRole('rowheader', { name: 'ecran_pouces' })).toBeTruthy();
    expect(within(screen.getByRole('table')).getByText('Filtrable')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Ajouter la définition' }));
    expect(await screen.findByText('Saisissez un libellé.')).toBeTruthy();
    expect(screen.getByText('Saisissez un groupe.')).toBeTruthy();
    expect(mocks.createAttribute).not.toHaveBeenCalled();
  });
});
