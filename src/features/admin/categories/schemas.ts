import { z } from 'zod';

export const adminCategorySchema = z.object({
  id: z.string(),
  parentId: z.string().nullable(),
  name: z.string(),
  slug: z.string(),
  description: z.string().nullable(),
  image: z.object({ publicId: z.string(), alt: z.string() }).nullable(),
  position: z.number(),
  isActive: z.boolean(),
});

export const adminAttributeSchema = z.object({
  id: z.string(),
  categoryId: z.string(),
  key: z.string(),
  label: z.string(),
  type: z.enum(['NUMBER', 'TEXT', 'BOOLEAN', 'ENUM']),
  scope: z.enum(['PRODUCT', 'VARIANT']),
  groupLabel: z.string(),
  unit: z.string().nullable(),
  isFilterable: z.boolean(),
  isComparable: z.boolean(),
  isHighlight: z.boolean(),
  position: z.number(),
  enumValues: z.array(z.string()).nullable(),
});

export const adminCategoryListSchema = z.array(adminCategorySchema);
export const adminAttributeListSchema = z.array(adminAttributeSchema);

export type AdminCategory = z.output<typeof adminCategorySchema>;
export type AdminAttribute = z.output<typeof adminAttributeSchema>;
export type AttributeType = AdminAttribute['type'];
export type AttributeScope = AdminAttribute['scope'];
