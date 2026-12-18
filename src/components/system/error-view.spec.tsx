// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ErrorView } from './error-view';

describe('ErrorView', () => {
  it('shows the heading and the reference when there is a digest', () => {
    render(<ErrorView digest="abc123" onRetry={() => undefined} />);

    expect(screen.getByRole('heading', { name: 'Une erreur est survenue' })).toBeInTheDocument();
    expect(screen.getByText('Référence : abc123')).toBeInTheDocument();
  });

  it('shows no reference without a digest', () => {
    render(<ErrorView onRetry={() => undefined} />);

    expect(screen.queryByText(/Référence/)).toBeNull();
  });

  it('calls onRetry from the retry button', () => {
    const onRetry = vi.fn();
    render(<ErrorView onRetry={onRetry} />);

    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('links back to the home page', () => {
    render(<ErrorView onRetry={() => undefined} />);

    expect(screen.getByRole('link', { name: 'Retour à l’accueil' })).toHaveAttribute('href', '/');
  });
});
