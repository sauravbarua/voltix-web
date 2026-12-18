// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Pagination, pageWindow } from './pagination';

const hrefFor = (page: number) => `/x?page=${page}`;

describe('pageWindow', () => {
  it('shows up to five pages around the current one', () => {
    expect(pageWindow(1, 10)).toEqual([1, 2, 3, 4, 5]);
    expect(pageWindow(5, 10)).toEqual([3, 4, 5, 6, 7]);
    expect(pageWindow(10, 10)).toEqual([6, 7, 8, 9, 10]);
    expect(pageWindow(2, 4)).toEqual([1, 2, 3, 4]);
    expect(pageWindow(1, 1)).toEqual([1]);
  });
});

describe('Pagination', () => {
  it('renders nothing for a single page', () => {
    const { container } = render(<Pagination page={1} totalPages={1} hrefFor={hrefFor} />);

    expect(container.firstChild).toBeNull();
  });

  it('links the pages, marks the current one and links both neighbours', () => {
    render(<Pagination page={2} totalPages={4} hrefFor={hrefFor} />);

    expect(screen.getByRole('link', { name: 'Page 3' }).getAttribute('href')).toBe('/x?page=3');
    expect(screen.getByRole('link', { name: 'Page 2' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('link', { name: /Précédent/ }).getAttribute('href')).toBe('/x?page=1');
    expect(screen.getByRole('link', { name: /Suivant/ }).getAttribute('href')).toBe('/x?page=3');
  });

  it('has no Précédent link on the first page', () => {
    render(<Pagination page={1} totalPages={3} hrefFor={hrefFor} />);

    expect(screen.queryByRole('link', { name: /Précédent/ })).toBeNull();
    expect(screen.getByRole('link', { name: /Suivant/ })).toBeTruthy();
  });

  it('has no Suivant link on the last page', () => {
    render(<Pagination page={3} totalPages={3} hrefFor={hrefFor} />);

    expect(screen.queryByRole('link', { name: /Suivant/ })).toBeNull();
    expect(screen.getByRole('link', { name: /Précédent/ })).toBeTruthy();
  });
});
