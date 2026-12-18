import { z } from 'zod';
import { brandSummarySchema, imageSchema, productCardSchema } from './schemas';

/* Response schemas of the listing, the category tree and the brands. Written by hand, like schemas.ts. */

export const facetValueSchema = z.object({
  value: z.string(),
  label: z.string(),
  count: z.number().int().nonnegative(),
});
export type FacetValue = z.output<typeof facetValueSchema>;

export const appliedFilterSchema = z.object({
  key: z.string(),
  label: z.string(),
  value: z.string(),
});
export type AppliedFilter = z.output<typeof appliedFilterSchema>;

const categoryLinkSchema = z.object({ id: z.string(), name: z.string(), slug: z.string() });

export const categoryDetailSchema = categoryLinkSchema.extend({
  description: z.string().nullable(),
  image: imageSchema.nullable(),
  breadcrumb: z.array(categoryLinkSchema),
  children: z.array(categoryLinkSchema.extend({ productCount: z.number().int().nonnegative() })),
});
export type CategoryDetail = z.output<typeof categoryDetailSchema>;

export const priceBoundsSchema = z.object({
  min: z.number().int().nullable(),
  max: z.number().int().nullable(),
});
export type PriceBounds = z.output<typeof priceBoundsSchema>;

export const listingSchema = z.object({
  items: z.array(productCardSchema),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  category: categoryDetailSchema.nullable(),
  facets: z.object({
    brands: z.array(facetValueSchema),
    price: priceBoundsSchema,
    inStockCount: z.number().int().nonnegative(),
    ratings: z.array(z.object({ min: z.number().int(), count: z.number().int().nonnegative() })),
  }),
  appliedFilters: z.array(appliedFilterSchema),
});
export type Listing = z.output<typeof listingSchema>;

export interface CategoryTreeNode {
  id: string;
  name: string;
  slug: string;
  productCount: number;
  children: CategoryTreeNode[];
}

export const categoryTreeNodeSchema: z.ZodType<CategoryTreeNode> = z.lazy(() =>
  z.object({
    id: z.string(),
    name: z.string(),
    slug: z.string(),
    productCount: z.number().int().nonnegative(),
    children: z.array(categoryTreeNodeSchema),
  }),
);

export const categoryTreeSchema = z.object({ items: z.array(categoryTreeNodeSchema) });
export const brandsSchema = z.object({ items: z.array(brandSummarySchema) });
