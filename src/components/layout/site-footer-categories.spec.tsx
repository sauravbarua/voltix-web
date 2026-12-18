// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SiteFooter } from './site-footer';

describe('SiteFooter categories', () => {
  it('adds a column with a link per category', () => {
    render(<SiteFooter categories={[{ name: 'Smartphones', slug: 'smartphones' }]} />);

    expect(screen.getByText('Catégories')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Smartphones' })).toHaveAttribute(
      'href',
      '/categories/smartphones',
    );
  });

  it('has no categories column without categories', () => {
    render(<SiteFooter />);

    expect(screen.queryByText('Catégories')).toBeNull();
  });
});
