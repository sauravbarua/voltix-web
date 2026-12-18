import { z } from 'zod';

export const authUserSchema = z.object({
  id: z.string(),
  email: z.string(),
  role: z.enum(['CUSTOMER', 'ADMIN']),
  firstName: z.string(),
  lastName: z.string(),
  phone: z.string().nullable(),
});
export type AuthUser = z.output<typeof authUserSchema>;

/** The answer of login, refresh, Google callback and GET /me. */
export const sessionSchema = z.object({ user: authUserSchema });

export const googleStartSchema = z.object({ url: z.url() });
