import { z } from 'zod';
import { availabilitySchema, brandRefSchema, imageSchema, productCardSchema } from './schemas';

/* Hand-written response schemas of GET /products/:slug, its reviews and its related products. */

const categoryRefSchema = z.object({ id: z.string(), name: z.string(), slug: z.string() });

const variantSchema = z.object({
  id: z.string(),
  sku: z.string(),
  ean: z.string().nullable(),
  priceCents: z.number().int().nonnegative(),
  compareAtPriceCents: z.number().int().nonnegative().nullable(),
  availability: availabilitySchema,
  lowStockQuantity: z.number().int().nonnegative().nullable(),
  /** Axis key to raw value, for example { couleur: 'noir', stockage: '128' }. */
  attributes: z.record(z.string(), z.string()),
  imageIds: z.array(z.string()),
});

export const productDetailSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  brand: brandRefSchema.extend({ logo: imageSchema.nullable() }),
  category: categoryRefSchema,
  breadcrumb: z.array(categoryRefSchema),
  shortDescription: z.string(),
  description: z.string(),
  images: z.array(imageSchema.extend({ id: z.string(), variantIds: z.array(z.string()) })),
  axes: z.array(
    z.object({
      key: z.string(),
      label: z.string(),
      type: z.string(),
      unit: z.string().nullable(),
      values: z.array(
        z.object({ value: z.string(), label: z.string(), swatchHex: z.string().nullable() }),
      ),
    }),
  ),
  variants: z.array(variantSchema),
  defaultVariantId: z.string(),
  specGroups: z.array(
    z.object({
      label: z.string(),
      items: z.array(
        z.object({ label: z.string(), value: z.string(), unit: z.string().nullable() }),
      ),
    }),
  ),
  rating: z.object({
    average: z.number().min(0).max(5).nullable(),
    count: z.number().int().nonnegative(),
    distribution: z.object({
      '1': z.number().int().nonnegative(),
      '2': z.number().int().nonnegative(),
      '3': z.number().int().nonnegative(),
      '4': z.number().int().nonnegative(),
      '5': z.number().int().nonnegative(),
    }),
  }),
  seo: z.object({ title: z.string(), description: z.string() }),
  updatedAt: z.string(),
});
export type ProductDetail = z.output<typeof productDetailSchema>;

export const reviewSchema = z.object({
  id: z.string(),
  rating: z.number().int().min(1).max(5),
  title: z.string(),
  body: z.string(),
  authorName: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Review = z.output<typeof reviewSchema>;

export const reviewsSchema = z.object({
  items: z.array(reviewSchema),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  total: z.number().int().nonnegative(),
});
export type ReviewPage = z.output<typeof reviewsSchema>;

export const relatedSchema = z.object({ items: z.array(productCardSchema) });
