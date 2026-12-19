import { z } from 'zod';

export const adminBrandSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  description: z.string().nullable(),
  logo: z.object({ publicId: z.string(), alt: z.string() }).nullable(),
});

export const adminBrandListSchema = z.array(adminBrandSchema);

export type AdminBrand = z.output<typeof adminBrandSchema>;
