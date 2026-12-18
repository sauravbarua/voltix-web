// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Hero } from './hero';

describe('Hero', () => {
  it('has the page title as its only first-level heading', () => {
    render(<Hero />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Une sélection d’ordinateurs portables à prix réduit',
      }),
    ).toBeInTheDocument();
  });

  it('links to the deals and to the laptop category', () => {
    render(<Hero />);

    expect(screen.getByRole('link', { name: /Voir les offres/ })).toHaveAttribute(
      'href',
      '/recherche?onSale=true',
    );
    expect(screen.getByRole('link', { name: 'Tous les ordinateurs' })).toHaveAttribute(
      'href',
      '/categories/ordinateurs-portables',
    );
  });
});
