export interface SignatureLine {
  variantId: string;
  quantity: number;
}

/** What one payment attempt is about: the address and the cart content. */
export function checkoutSignature(addressId: string, lines: readonly SignatureLine[]): string {
  const content = lines
    .map((line) => `${line.variantId}:${line.quantity}`)
    .sort()
    .join(',');
  return `${addressId}|${content}`;
}

/**
 * Keeps one Idempotency-Key per attempt. Retrying the same attempt (after a network error,
 * say) reuses the key, so the API cannot create two orders. A different address or cart
 * is a different attempt and gets a new key.
 */
export function createKeyHolder(generate: () => string = () => crypto.randomUUID()) {
  let current: { signature: string; key: string } | null = null;
  return {
    keyFor(signature: string): string {
      if (current?.signature !== signature) current = { signature, key: generate() };
      return current.key;
    },
  };
}
