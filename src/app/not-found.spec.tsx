// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import NotFound from './not-found';

describe('NotFound', () => {
  it('shows the heading', () => {
    render(<NotFound />);

    expect(screen.getByRole('heading', { name: 'Page introuvable' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Erreur 404' })).toBeInTheDocument();
  });

  it('offers a search that goes to the search page', () => {
    render(<NotFound />);

    expect(screen.getByRole('search')).toHaveAttribute('action', '/recherche');
    expect(screen.getByRole('searchbox', { name: 'Rechercher un produit' })).toHaveAttribute(
      'name',
      'q',
    );
  });

  it('links back to the home page', () => {
    render(<NotFound />);

    expect(screen.getByRole('link', { name: /Retour à l’accueil/ })).toHaveAttribute('href', '/');
  });
});
