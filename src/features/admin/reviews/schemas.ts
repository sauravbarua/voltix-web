import { z } from 'zod';

export const adminReviewSchema = z.object({
  id: z.string(),
  rating: z.number().int(),
  title: z.string(),
  body: z.string(),
  authorName: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  status: z.enum(['PUBLISHED', 'HIDDEN']),
  product: z.object({ id: z.string(), name: z.string(), slug: z.string() }),
});

export const adminReviewPageSchema = z.object({
  items: z.array(adminReviewSchema),
  page: z.number().int(),
  pageSize: z.number().int(),
  total: z.number().int(),
});

export type AdminReview = z.infer<typeof adminReviewSchema>;
export type AdminReviewPage = z.infer<typeof adminReviewPageSchema>;
