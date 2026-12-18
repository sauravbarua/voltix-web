// @vitest-environment jsdom
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SiteHeader } from './site-header';

describe('SiteHeader', () => {
  it('has the logo link and a search form that submits q to the search page', () => {
    render(<SiteHeader />);

    expect(screen.getByRole('link', { name: 'Voltix, accueil' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('search')).toHaveAttribute('action', '/recherche');
    expect(
      screen.getByRole('searchbox', { name: 'Rechercher un produit, une catégorie ou une marque' }),
    ).toHaveAttribute('name', 'q');
  });

  it('has a button that opens the mobile menu', () => {
    render(<SiteHeader />);

    expect(screen.getByRole('button', { name: 'Ouvrir le menu' })).toHaveAttribute(
      'aria-haspopup',
      'dialog',
    );
  });

  it('lists the brands and promotions links in the main navigation', () => {
    render(<SiteHeader />);
    const nav = within(screen.getByRole('navigation', { name: 'Navigation principale' }));

    expect(nav.getByRole('link', { name: 'Marques' })).toHaveAttribute('href', '/marques');
    expect(nav.getByRole('link', { name: 'Promotions' })).toHaveAttribute(
      'href',
      '/recherche?onSale=true',
    );
  });

  it('opens the account panel and closes it with Escape', () => {
    render(<SiteHeader />);
    const trigger = screen.getByRole('button', { name: 'Se connecter' });

    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('Bienvenue chez Voltix')).not.toBeVisible();

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Bienvenue chez Voltix')).toBeVisible();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes the panel on a press outside', () => {
    render(<SiteHeader />);
    const trigger = screen.getByRole('button', { name: 'Se connecter' });

    fireEvent.click(trigger);
    fireEvent.pointerDown(document.body);

    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('shows the empty mini-cart', () => {
    render(<SiteHeader />);

    fireEvent.click(screen.getByRole('button', { name: 'Panier' }));

    expect(screen.getByText('Votre panier est vide')).toBeVisible();
  });
});
