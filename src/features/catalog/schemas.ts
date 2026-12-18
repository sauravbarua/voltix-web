import { z } from 'zod';

/*
 * openapi.json describes request bodies only, so these response schemas are written by hand.
 * They follow the API source (catalog.types.ts) and the real answers of /api/v1/home.
 */

export const imageSchema = z.object({
  publicId: z.string().min(1),
  alt: z.string(),
});

export const brandRefSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
});

export const availabilitySchema = z.enum(['IN_STOCK', 'LOW_STOCK', 'OUT_OF_STOCK']);
export type Availability = z.output<typeof availabilitySchema>;

export const productCardSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  brand: brandRefSchema,
  image: imageSchema.nullable(),
  priceFromCents: z.number().int().nonnegative(),
  compareAtFromCents: z.number().int().nonnegative().nullable(),
  hasMultiplePrices: z.boolean(),
  rating: z.object({
    average: z.number().min(0).max(5).nullable(),
    count: z.number().int().nonnegative(),
  }),
  availability: availabilitySchema,
  lowStockQuantity: z.number().int().nonnegative().nullable(),
  keySpecs: z.array(z.object({ label: z.string(), value: z.string() })),
  badges: z.array(z.enum(['SALE', 'NEW'])),
});
export type ProductCardData = z.output<typeof productCardSchema>;

export const categorySummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  image: imageSchema.nullable(),
  productCount: z.number().int().nonnegative(),
});
export type CategorySummary = z.output<typeof categorySummarySchema>;

export const brandSummarySchema = brandRefSchema.extend({
  description: z.string().nullable(),
  logo: imageSchema.nullable(),
  productCount: z.number().int().nonnegative(),
});
export type BrandSummary = z.output<typeof brandSummarySchema>;
