import { apiRequest } from '@/lib/api/request';
import { adminReviewPageSchema, adminReviewSchema } from './schemas';
import { REVIEWS_PAGE_SIZE } from './query';

export function listAdminReviews(options: {
  page: number;
  status: 'PUBLISHED' | 'HIDDEN' | null;
  signal: AbortSignal;
}) {
  return apiRequest('/admin/reviews', adminReviewPageSchema, {
    query: {
      page: options.page,
      pageSize: REVIEWS_PAGE_SIZE,
      ...(options.status ? { status: options.status } : {}),
    },
    signal: options.signal,
  });
}

/** `POST /admin/reviews/:id/hide` or `/unhide`. Asking for the state a review is already in changes nothing. */
export function setReviewHidden(reviewId: string, hidden: boolean) {
  return apiRequest(`/admin/reviews/${reviewId}/${hidden ? 'hide' : 'unhide'}`, adminReviewSchema, {
    method: 'POST',
  });
}
