import { z } from 'zod';

export const ORDER_STATUSES = [
  'PENDING_PAYMENT',
  'PAID',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
  'EXPIRED',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

const topEntrySchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  units: z.number().int(),
  revenueCents: z.number().int(),
});

export const statsDaySchema = z.object({
  date: z.string(),
  revenueCents: z.number().int(),
  orders: z.number().int(),
  newCustomers: z.number().int(),
});

export const statsSchema = z.object({
  from: z.string(),
  to: z.string(),
  totals: z.object({
    revenueCents: z.number().int(),
    orders: z.number().int(),
    newCustomers: z.number().int(),
  }),
  days: z.array(statsDaySchema),
  ordersByStatus: z.object({
    PENDING_PAYMENT: z.number().int(),
    PAID: z.number().int(),
    SHIPPED: z.number().int(),
    DELIVERED: z.number().int(),
    CANCELLED: z.number().int(),
    EXPIRED: z.number().int(),
  }),
  topProducts: z.array(topEntrySchema),
  topCategories: z.array(topEntrySchema),
  topBrands: z.array(topEntrySchema),
  lowStockCount: z.number().int(),
  hiddenReviewsCount: z.number().int(),
});

export type AdminStats = z.infer<typeof statsSchema>;
export type StatsDay = z.infer<typeof statsDaySchema>;
export type TopEntry = AdminStats['topProducts'][number];
