// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AppliedChips } from './applied-chips';

const chips = [
  { key: 'brand', label: 'Apple', value: 'apple' },
  { key: 'inStock', label: 'En stock', value: 'true' },
];

describe('AppliedChips', () => {
  it('shows one removal link per filter and a link to clear them all', () => {
    render(
      <AppliedChips chips={chips} hrefFor={(chip) => `/c?without=${chip.key}`} clearHref="/c" />,
    );

    expect(
      screen.getByRole('link', { name: 'Retirer le filtre : Apple' }).getAttribute('href'),
    ).toBe('/c?without=brand');
    expect(screen.getByRole('link', { name: 'Retirer le filtre : En stock' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Tout effacer' }).getAttribute('href')).toBe('/c');
  });

  it('renders nothing without filters', () => {
    const { container } = render(<AppliedChips chips={[]} hrefFor={() => '/c'} clearHref="/c" />);

    expect(container.firstChild).toBeNull();
  });
});
