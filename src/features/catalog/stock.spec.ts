import { describe, expect, it } from 'vitest';
import { stockView } from './stock';

describe('stockView', () => {
  it('shows a green pill when the product is in stock', () => {
    expect(stockView('IN_STOCK', null)).toMatchObject({
      label: 'En stock',
      pill: 'bg-ok-bg text-ok-ink',
    });
  });

  it('shows the remaining quantity when stock is low', () => {
    expect(stockView('LOW_STOCK', 3).label).toBe('Stock faible : plus que 3');
  });

  it('copes with a low-stock product that has no quantity', () => {
    expect(stockView('LOW_STOCK', null).label).toBe('Stock faible');
  });

  it('shows a neutral pill when the product is out of stock', () => {
    expect(stockView('OUT_OF_STOCK', null)).toMatchObject({
      label: 'Rupture de stock',
      pill: 'bg-soft text-neutral-ink',
    });
  });
});
