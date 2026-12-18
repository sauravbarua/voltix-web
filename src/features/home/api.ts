import { z } from 'zod';
import {
  brandSummarySchema,
  categorySummarySchema,
  productCardSchema,
} from '@/features/catalog/schemas';
import { apiRequest } from '@/lib/api/request';
import { getEnv } from '@/lib/env';

export const homeSchema = z.object({
  categories: z.array(categorySummarySchema),
  deals: z.array(productCardSchema),
  newArrivals: z.array(productCardSchema),
  topBrands: z.array(brandSummarySchema),
});
export type Home = z.output<typeof homeSchema>;

/** The home data is public and the same for everyone, so Next keeps it for a minute. */
export const HOME_REVALIDATE_SECONDS = 60;

/** Server-side only: calls the API directly (not through the web proxy). */
export function getHome(): Promise<Home> {
  return apiRequest('/home', homeSchema, {
    baseUrl: getEnv().API_URL,
    next: { revalidate: HOME_REVALIDATE_SECONDS },
  });
}
