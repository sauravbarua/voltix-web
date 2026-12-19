import { z } from 'zod';

const pageOf = <T extends z.ZodType>(item: T) =>
  z.object({
    items: z.array(item),
    page: z.number().int(),
    pageSize: z.number().int(),
    total: z.number().int(),
  });

export const inventoryRowSchema = z.object({
  variantId: z.string(),
  sku: z.string(),
  productId: z.string(),
  productName: z.string(),
  stockAvailable: z.number().int(),
  isActive: z.boolean(),
});
export const inventoryPageSchema = pageOf(inventoryRowSchema);
export type InventoryRow = z.infer<typeof inventoryRowSchema>;
export type InventoryPage = z.infer<typeof inventoryPageSchema>;

export const movementSchema = z.object({
  id: z.string(),
  delta: z.number().int(),
  type: z.enum(['RECEIPT', 'ADJUSTMENT', 'RESERVE', 'RELEASE']),
  reason: z.string().nullable(),
  orderId: z.string().nullable(),
  actorUserId: z.string().nullable(),
  createdAt: z.string(),
});
export const movementPageSchema = pageOf(movementSchema);
export type Movement = z.infer<typeof movementSchema>;
export type MovementPage = z.infer<typeof movementPageSchema>;

export const stockResultSchema = z.object({
  variantId: z.string(),
  stockAvailable: z.number().int(),
});
