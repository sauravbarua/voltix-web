import { z } from 'zod';

const isHttps = (value: string): boolean => {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
};

export const addressSchema = z.object({
  id: z.string(),
  label: z.string().nullable(),
  firstName: z.string(),
  lastName: z.string(),
  line1: z.string(),
  line2: z.string().nullable(),
  postalCode: z.string(),
  city: z.string(),
  country: z.string(),
  phone: z.string(),
  isDefault: z.boolean(),
});

export const addressListSchema = z.object({ items: z.array(addressSchema) });

// Only an https URL is ever followed: the browser leaves the site on this value.
export const checkoutResultSchema = z.object({
  order: z.object({ id: z.string(), number: z.string() }),
  checkoutUrl: z.string().refine(isHttps, 'The checkout URL must use https').nullable(),
});

export type Address = z.infer<typeof addressSchema>;
export type CheckoutResult = z.infer<typeof checkoutResultSchema>;
