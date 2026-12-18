import { describe, expect, it } from 'vitest';
import { makeCart, makeLine } from './fixtures';
import { blocksCheckout, itemsLabel, lineMaxQuantity, shippingProgress } from './totals';

describe('cart totals helpers', () => {
  it('writes the number of articles in French', () => {
    expect(itemsLabel(1)).toBe('1 article');
    expect(itemsLabel(3)).toBe('3 articles');
  });

  it('computes the progress towards free shipping', () => {
    const near = makeCart([makeLine()], { subtotalCents: 3997, freeShippingRemainingCents: 1003 });
    expect(shippingProgress(near.totals)).toEqual({
      free: false,
      percent: 80,
      remainingCents: 1003,
    });
    const free = makeCart([makeLine()], { subtotalCents: 6000, freeShippingRemainingCents: 0 });
    expect(shippingProgress(free.totals)).toEqual({ free: true, percent: 100, remainingCents: 0 });
  });

  it('blocks the checkout only for a quantity above the stock', () => {
    expect(blocksCheckout([makeLine({ issue: 'QUANTITY_EXCEEDS_STOCK' })])).toBe(true);
    expect(
      blocksCheckout([makeLine({ issue: 'UNAVAILABLE' }), makeLine({ priceChanged: true })]),
    ).toBe(false);
  });

  it('limits a line to the stock and to ten units', () => {
    expect(lineMaxQuantity(makeLine({ availableQuantity: null }))).toBe(10);
    expect(lineMaxQuantity(makeLine({ availableQuantity: 3 }))).toBe(3);
    expect(lineMaxQuantity(makeLine({ availableQuantity: 0 }))).toBe(1);
    expect(lineMaxQuantity(makeLine({ availableQuantity: 25 }))).toBe(10);
  });
});
