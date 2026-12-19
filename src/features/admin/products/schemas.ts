import { z } from 'zod';

export const productStatusSchema = z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED']);
export type ProductStatus = z.infer<typeof productStatusSchema>;

export const PRODUCT_STATUSES: readonly ProductStatus[] = productStatusSchema.options;

export const adminProductSummarySchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  status: productStatusSchema,
  brand: z.object({ id: z.string(), name: z.string() }),
  category: z.object({ id: z.string(), name: z.string() }),
  minPriceCents: z.number().int().nonnegative(),
  variantCount: z.number().int().nonnegative(),
  updatedAt: z.string(),
});
export type AdminProductSummary = z.infer<typeof adminProductSummarySchema>;

export const adminProductPageSchema = z.object({
  items: z.array(adminProductSummarySchema),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  total: z.number().int().nonnegative(),
});
export type AdminProductPage = z.infer<typeof adminProductPageSchema>;

/** GET /admin/categories returns a flat array; the products filter only needs these three fields. */
export const categoryOptionsSchema = z.array(
  z.object({ id: z.string(), parentId: z.string().nullable(), name: z.string() }),
);
export type CategoryOption = z.infer<typeof categoryOptionsSchema>[number];

/** POST /admin/products/:id/status returns the whole product; the list only needs these two fields. */
export const statusResultSchema = z.object({ id: z.string(), status: productStatusSchema });
