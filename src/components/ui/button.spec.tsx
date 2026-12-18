// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Button } from './button';

describe('Button', () => {
  it('renders a button of type "button" with the primary look', () => {
    render(<Button>Payer</Button>);
    const button = screen.getByRole('button', { name: 'Payer' });

    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveClass('bg-accent', 'min-h-12');
  });

  it('applies the chosen variant and size', () => {
    render(
      <Button variant="outline" size="sm">
        Annuler
      </Button>,
    );

    expect(screen.getByRole('button', { name: 'Annuler' })).toHaveClass('border-ink', 'min-h-11');
  });

  it('is disabled and busy while loading', () => {
    render(<Button loading>Envoi en cours…</Button>);
    const button = screen.getByRole('button', { name: 'Envoi en cours…' });

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
  });

  it('can be disabled by the caller without being busy', () => {
    render(<Button disabled>Désactivé</Button>);
    const button = screen.getByRole('button', { name: 'Désactivé' });

    expect(button).toBeDisabled();
    expect(button).not.toHaveAttribute('aria-busy');
  });

  it('renders the child element when asChild is set', () => {
    render(
      <Button asChild>
        <a href="/panier">Panier</a>
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Panier' });

    expect(link).toHaveAttribute('href', '/panier');
    expect(link).toHaveClass('bg-accent');
    expect(screen.queryByRole('button')).toBeNull();
  });
});
