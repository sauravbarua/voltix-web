// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { Suggestions } from '@/features/search/schemas';

import { SearchBox } from './search-box';

const mocks = vi.hoisted(() => ({ fetchSuggestions: vi.fn() }));
vi.mock('@/features/search/api', () => ({ fetchSuggestions: mocks.fetchSuggestions }));

const brand = { id: 'b1', name: 'Lenovo', slug: 'lenovo' };
const found: Suggestions = {
  products: [
    {
      id: 'p1',
      slug: 'ideapad-slim-5',
      name: 'IdeaPad Slim 5',
      brand,
      image: null,
      priceFromCents: 64900,
    },
  ],
  categories: [{ id: 'c1', name: 'Ordinateurs portables', slug: 'ordinateurs-portables' }],
  brands: [brand],
};

function renderBox() {
  return render(
    <form role="search">
      <SearchBox cloudName="demo" />
    </form>,
  );
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('SearchBox', () => {
  it('does not call the API under two characters', async () => {
    renderBox();
    fireEvent.change(screen.getByLabelText(/Rechercher/), { target: { value: 'l' } });
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(mocks.fetchSuggestions).not.toHaveBeenCalled();
    expect(screen.queryByLabelText('Suggestions de recherche')).toBeNull();
  });

  it('lists the products, categories and brands that match', async () => {
    mocks.fetchSuggestions.mockResolvedValue(found);
    renderBox();
    fireEvent.change(screen.getByLabelText(/Rechercher/), { target: { value: 'lenovo' } });
    expect(await screen.findByText('Lenovo IdeaPad Slim 5')).toBeTruthy();
    expect(mocks.fetchSuggestions.mock.calls[0]?.[0]).toBe('lenovo');
    expect(screen.getByText('Ordinateurs portables')).toBeTruthy();
    const links = screen.getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toContain('/marques/lenovo');
  });

  it('says so when nothing matches, and closes with Escape', async () => {
    mocks.fetchSuggestions.mockResolvedValue({ products: [], categories: [], brands: [] });
    renderBox();
    const input = screen.getByLabelText(/Rechercher/);
    fireEvent.change(input, { target: { value: 'zzzz' } });
    expect(await screen.findByText('Aucune suggestion')).toBeTruthy();
    fireEvent.keyDown(input, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByLabelText('Suggestions de recherche')).toBeNull());
  });

  it('keeps the search possible when the suggestions fail', async () => {
    mocks.fetchSuggestions.mockRejectedValue(new Error('down'));
    renderBox();
    fireEvent.change(screen.getByLabelText(/Rechercher/), { target: { value: 'lenovo' } });
    expect(await screen.findByText(/Suggestions indisponibles/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Chercher' })).toBeTruthy();
  });
});
