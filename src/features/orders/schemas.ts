import { z } from 'zod';

export const ORDER_STATUSES = [
  'PENDING_PAYMENT',
  'PAID',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
  'EXPIRED',
] as const;

export const orderStatusSchema = z.enum(ORDER_STATUSES);

const imageSchema = z.object({ publicId: z.string(), alt: z.string() });

export const orderItemSchema = z.object({
  id: z.string(),
  productName: z.string(),
  productSlug: z.string(),
  variantLabel: z.string(),
  sku: z.string(),
  image: imageSchema.nullable(),
  unitPriceCents: z.number(),
  quantity: z.number(),
  lineTotalCents: z.number(),
  canReview: z.boolean(),
});

export const orderSchema = z.object({
  id: z.string(),
  number: z.string(),
  status: orderStatusSchema,
  createdAt: z.string(),
  expiresAt: z.string().nullable(),
  paidAt: z.string().nullable(),
  items: z.array(orderItemSchema),
  subtotalCents: z.number(),
  shippingCents: z.number(),
  vatIncludedCents: z.number(),
  totalCents: z.number(),
  shippingAddress: z.object({
    firstName: z.string(),
    lastName: z.string(),
    line1: z.string(),
    line2: z.string().nullable(),
    postalCode: z.string(),
    city: z.string(),
    country: z.string(),
    phone: z.string(),
  }),
  timeline: z.array(z.object({ status: z.string(), at: z.string() })),
  tracking: z
    .object({ carrier: z.string().nullable(), trackingNumber: z.string().nullable() })
    .nullable(),
  canCancel: z.boolean(),
});

export const orderPageSchema = z.object({
  items: z.array(orderSchema),
  page: z.number(),
  pageSize: z.number(),
  total: z.number(),
});

export type OrderStatus = z.infer<typeof orderStatusSchema>;
export type OrderItem = z.infer<typeof orderItemSchema>;
export type Order = z.infer<typeof orderSchema>;
export type OrderPage = z.infer<typeof orderPageSchema>;
