import { z } from 'zod';

import { orderSchema, orderStatusSchema } from '@/features/orders/schemas';

export const adminOrderSummarySchema = z.object({
  id: z.string(),
  number: z.string(),
  status: orderStatusSchema,
  email: z.string(),
  customerName: z.string(),
  itemCount: z.number(),
  totalCents: z.number(),
  createdAt: z.string(),
  paidAt: z.string().nullable(),
  shippedAt: z.string().nullable(),
  deliveredAt: z.string().nullable(),
});

export const adminOrderPageSchema = z.object({
  items: z.array(adminOrderSummarySchema),
  page: z.number(),
  pageSize: z.number(),
  total: z.number(),
});

/** The customer's order plus who bought it. */
export const adminOrderSchema = orderSchema.extend({
  email: z.string(),
  customer: z.object({ id: z.string(), firstName: z.string(), lastName: z.string() }),
});

export type AdminOrderSummary = z.output<typeof adminOrderSummarySchema>;
export type AdminOrderPage = z.output<typeof adminOrderPageSchema>;
export type AdminOrder = z.output<typeof adminOrderSchema>;
