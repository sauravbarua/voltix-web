// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { QuantityField } from './quantity-field';

describe('QuantityField', () => {
  it('steps up and keeps the minimum at 1', () => {
    const onChange = vi.fn();
    render(<QuantityField value={1} onChange={onChange} />);

    expect(screen.getByRole('button', { name: 'Diminuer la quantité' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Augmenter la quantité' }));

    expect(onChange).toHaveBeenCalledWith(2);
  });

  it('stops at the maximum', () => {
    render(<QuantityField value={10} onChange={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Augmenter la quantité' })).toBeDisabled();
    expect(screen.getByText('Maximum 10 par commande.')).toBeInTheDocument();
  });
});
