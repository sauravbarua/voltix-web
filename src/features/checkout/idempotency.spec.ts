import { describe, expect, it } from 'vitest';

import { checkoutSignature, createKeyHolder } from './idempotency';

const lines = [
  { variantId: 'v1', quantity: 1 },
  { variantId: 'v2', quantity: 2 },
];

describe('idempotency key', () => {
  it('reuses the key for the same attempt', () => {
    let count = 0;
    const holder = createKeyHolder(() => `key-${++count}`);
    const signature = checkoutSignature('a1', lines);
    expect(holder.keyFor(signature)).toBe('key-1');
    expect(holder.keyFor(signature)).toBe('key-1');
  });

  it('renews the key when the address or the cart changes', () => {
    let count = 0;
    const holder = createKeyHolder(() => `key-${++count}`);
    expect(holder.keyFor(checkoutSignature('a1', lines))).toBe('key-1');
    expect(holder.keyFor(checkoutSignature('a2', lines))).toBe('key-2');
    expect(holder.keyFor(checkoutSignature('a2', [{ variantId: 'v1', quantity: 3 }]))).toBe(
      'key-3',
    );
  });

  it('does not depend on the order of the lines', () => {
    expect(checkoutSignature('a1', lines)).toBe(checkoutSignature('a1', [...lines].reverse()));
  });
});
