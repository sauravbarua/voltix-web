import { z } from 'zod';

const imageRefSchema = z.object({ publicId: z.string(), alt: z.string() });

export const cartLineSchema = z.object({
  id: z.string(),
  variantId: z.string(),
  productId: z.string(),
  productName: z.string(),
  productSlug: z.string(),
  variantLabel: z.string(),
  sku: z.string(),
  image: imageRefSchema.nullable(),
  unitPriceCents: z.number(),
  compareAtPriceCents: z.number().nullable(),
  priceChanged: z.boolean(),
  quantity: z.number().int(),
  lineTotalCents: z.number(),
  availability: z.enum(['IN_STOCK', 'LOW_STOCK', 'OUT_OF_STOCK']),
  availableQuantity: z.number().nullable(),
  issue: z.enum(['UNAVAILABLE', 'QUANTITY_EXCEEDS_STOCK']).nullable(),
});

export const cartTotalsSchema = z.object({
  subtotalCents: z.number(),
  shippingCents: z.number(),
  vatIncludedCents: z.number(),
  totalCents: z.number(),
  freeShippingRemainingCents: z.number(),
});

export const cartSchema = z.object({
  id: z.string(),
  lines: z.array(cartLineSchema),
  itemCount: z.number().int(),
  totals: cartTotalsSchema,
});

export type CartLine = z.output<typeof cartLineSchema>;
export type CartTotals = z.output<typeof cartTotalsSchema>;
export type Cart = z.output<typeof cartSchema>;
