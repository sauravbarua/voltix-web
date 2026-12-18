// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ClampedText } from './clamped-text';

describe('ClampedText', () => {
  it('has no toggle for a short text', () => {
    render(<ClampedText text="Un texte court." />);

    expect(screen.queryByRole('button')).toBeNull();
  });

  it('expands and collapses a long text', () => {
    render(<ClampedText text={'mot '.repeat(60)} />);

    const toggle = screen.getByRole('button', { name: 'Lire la suite' });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');

    fireEvent.click(toggle);

    expect(screen.getByRole('button', { name: 'Réduire' }).getAttribute('aria-expanded')).toBe(
      'true',
    );
  });
});
