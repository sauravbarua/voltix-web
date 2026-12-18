// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SiteHeader } from './site-header';

const categories = [
  { name: 'Smartphones', slug: 'smartphones' },
  { name: 'Audio', slug: 'audio' },
];

describe('SiteHeader categories', () => {
  it('lists the categories before the brands and promotions links', () => {
    render(<SiteHeader categories={categories} />);
    const nav = within(screen.getByRole('navigation', { name: 'Navigation principale' }));

    expect(nav.getAllByRole('link').map((link) => link.textContent)).toEqual([
      'Smartphones',
      'Audio',
      'Marques',
      'Promotions',
    ]);
    expect(nav.getByRole('link', { name: 'Audio' })).toHaveAttribute('href', '/categories/audio');
  });

  it('puts the same links in the mobile menu', () => {
    render(<SiteHeader categories={categories} />);
    const menu = within(screen.getByRole('navigation', { name: 'Menu principal', hidden: true }));

    expect(menu.getByRole('link', { name: 'Smartphones', hidden: true })).toHaveAttribute(
      'href',
      '/categories/smartphones',
    );
  });
});
