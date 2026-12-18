import type { Cart } from '@/features/cart/schemas';

/** A French message for the first cart line that cannot be bought as it is, or null. */
export function stockProblem(cart: Cart): string | null {
  const line = cart.lines.find((item) => item.issue !== null);
  if (!line) return null;
  if (line.issue === 'UNAVAILABLE')
    return `Un article n’est plus disponible : ${line.productName}.`;
  return `La quantité demandée de ${line.productName} dépasse le stock (${line.availableQuantity} disponible).`;
}
