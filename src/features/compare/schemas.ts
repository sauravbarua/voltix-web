import { z } from 'zod';

import { productCardSchema } from '@/features/catalog/schemas';

export const compareRowSchema = z.object({
  key: z.string(),
  label: z.string(),
  groupLabel: z.string(),
  unit: z.string().nullable(),
  /** One value per compared product, in the order of the request; the unit is already in the text. */
  values: z.array(z.string().nullable()),
  allEqual: z.boolean(),
});

/** GET /products/compare. */
export const compareSchema = z.object({
  category: z.object({ id: z.string(), name: z.string(), slug: z.string() }),
  products: z.array(productCardSchema),
  rows: z.array(compareRowSchema),
});

export type CompareRow = z.output<typeof compareRowSchema>;
export type Compare = z.output<typeof compareSchema>;
