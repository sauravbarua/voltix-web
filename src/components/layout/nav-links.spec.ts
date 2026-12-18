import { describe, expect, it } from 'vitest';
import { categoryNavLinks } from './nav-links';

describe('categoryNavLinks', () => {
  it('links every category to its page, in order', () => {
    expect(
      categoryNavLinks([
        { name: 'Smartphones', slug: 'smartphones' },
        { name: 'Audio', slug: 'audio' },
      ]),
    ).toEqual([
      { href: '/categories/smartphones', label: 'Smartphones' },
      { href: '/categories/audio', label: 'Audio' },
    ]);
  });
});
