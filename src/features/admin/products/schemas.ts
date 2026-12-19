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

export const attributeValueSchema = z.union([z.string(), z.number(), z.boolean()]);
export type AttributeValue = z.infer<typeof attributeValueSchema>;

export const adminAttributeSchema = z.object({
  id: z.string(),
  key: z.string(),
  label: z.string(),
  type: z.enum(['NUMBER', 'TEXT', 'BOOLEAN', 'ENUM']),
  scope: z.enum(['PRODUCT', 'VARIANT']),
  groupLabel: z.string(),
  unit: z.string().nullable(),
  position: z.number().int(),
  enumValues: z.array(z.string()).nullable(),
});
export const adminAttributeListSchema = z.array(adminAttributeSchema);
export type AttributeDef = z.infer<typeof adminAttributeSchema>;

export const adminVariantSchema = z.object({
  id: z.string(),
  sku: z.string(),
  ean: z.string().nullable(),
  priceCents: z.number().int(),
  compareAtPriceCents: z.number().int().nullable(),
  stockAvailable: z.number().int(),
  isActive: z.boolean(),
  position: z.number().int(),
  attributes: z.record(z.string(), attributeValueSchema),
  swatches: z.record(z.string(), z.string()),
});
export type AdminVariant = z.infer<typeof adminVariantSchema>;

export const adminImageSchema = z.object({
  id: z.string(),
  publicId: z.string(),
  alt: z.string(),
  position: z.number().int(),
  variantId: z.string().nullable(),
});

export const adminProductSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  status: productStatusSchema,
  brand: z.object({ id: z.string(), name: z.string(), slug: z.string() }),
  category: z.object({ id: z.string(), name: z.string(), slug: z.string() }),
  shortDescription: z.string(),
  description: z.string(),
  specs: z.record(z.string(), attributeValueSchema),
  variants: z.array(adminVariantSchema),
  images: z.array(adminImageSchema),
  publishedAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type AdminProduct = z.infer<typeof adminProductSchema>;

export const brandOptionsSchema = z.array(z.object({ id: z.string(), name: z.string() }));
export type BrandChoice = z.infer<typeof brandOptionsSchema>[number];
