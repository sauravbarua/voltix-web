import { z } from 'zod';

import { brandRefSchema, imageSchema } from '@/features/catalog/schemas';

const categoryRefSchema = z.object({ id: z.string(), name: z.string(), slug: z.string() });

/** GET /search/suggestions. */
export const suggestionsSchema = z.object({
  products: z.array(
    z.object({
      id: z.string(),
      slug: z.string(),
      name: z.string(),
      brand: brandRefSchema,
      image: imageSchema.nullable(),
      priceFromCents: z.number().int(),
    }),
  ),
  categories: z.array(categoryRefSchema),
  brands: z.array(brandRefSchema),
});

export type Suggestions = z.output<typeof suggestionsSchema>;
