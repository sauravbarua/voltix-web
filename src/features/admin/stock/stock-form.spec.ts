import { describe, expect, it } from 'vitest';
import { readStockChange } from './stock-form';

describe('readStockChange', () => {
  it('sends a positive quantity as a receipt', () => {
    expect(readStockChange({ delta: '20', reason: ' Réception fournisseur ' }).body).toEqual({
      type: 'RECEIPT',
      quantity: 20,
      reason: 'Réception fournisseur',
    });
    expect(readStockChange({ delta: '+3', reason: 'x' }).body).toEqual({
      type: 'RECEIPT',
      quantity: 3,
      reason: 'x',
    });
  });

  it('sends a negative quantity as an adjustment', () => {
    expect(readStockChange({ delta: '-4', reason: 'Casse' }).body).toEqual({
      type: 'ADJUSTMENT',
      delta: -4,
      reason: 'Casse',
    });
  });

  it('refuses an empty, decimal or text quantity', () => {
    for (const delta of ['', 'abc', '1.5', '2e3']) {
      expect(readStockChange({ delta, reason: 'x' }).errors.delta).toBe(
        'Saisissez une quantité entière, positive ou négative.',
      );
    }
  });

  it('refuses zero and huge quantities', () => {
    expect(readStockChange({ delta: '0', reason: 'x' }).errors.delta).toBe(
      'La variation ne peut pas être 0.',
    );
    expect(readStockChange({ delta: '-0', reason: 'x' }).errors.delta).toBe(
      'La variation ne peut pas être 0.',
    );
    expect(readStockChange({ delta: '1000001', reason: 'x' }).errors.delta).toMatch(/1 000 000/);
  });

  it('requires a reason of at most 200 characters', () => {
    expect(readStockChange({ delta: '1', reason: '   ' }).errors.reason).toBe(
      'Le motif est obligatoire.',
    );
    expect(readStockChange({ delta: '1', reason: 'a'.repeat(201) }).errors.reason).toMatch(/200/);
    expect(readStockChange({ delta: '1', reason: '   ' }).body).toBeNull();
  });
});
