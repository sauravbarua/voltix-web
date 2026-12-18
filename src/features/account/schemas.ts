import { z } from 'zod';

export const reviewStatusSchema = z.enum(['PUBLISHED', 'HIDDEN']);

const reviewFields = {
  id: z.string(),
  rating: z.number(),
  title: z.string(),
  body: z.string(),
  authorName: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
};

/** What PATCH /reviews/:id answers. */
export const reviewSchema = z.object(reviewFields);

export const myReviewSchema = z.object({
  ...reviewFields,
  status: reviewStatusSchema,
  product: z.object({ name: z.string(), slug: z.string() }),
});

export const reviewPageSchema = z.object({
  items: z.array(myReviewSchema),
  page: z.number(),
  pageSize: z.number(),
  total: z.number(),
});

export type Review = z.infer<typeof reviewSchema>;
export type MyReview = z.infer<typeof myReviewSchema>;
export type ReviewPage = z.infer<typeof reviewPageSchema>;
