import { sessionSchema } from '@/features/auth/schemas';
import { addressSchema, type Address } from '@/features/checkout/schemas';
import { apiCommand, apiRequest } from '@/lib/api/request';

import { reviewPageSchema, reviewSchema, type Review, type ReviewPage } from './schemas';
import type { AddressPatch } from './validation';

export const REVIEWS_PAGE_SIZE = 10;

// All calls run in the browser, through the same-origin proxy (base URL '').

export function updateProfile(body: { firstName: string; lastName: string; phone: string | null }) {
  return apiRequest('/me', sessionSchema, { method: 'PATCH', baseUrl: '', body });
}

export function updateAddress(
  id: string,
  body: AddressPatch | { isDefault: true },
): Promise<Address> {
  return apiRequest(`/me/addresses/${encodeURIComponent(id)}`, addressSchema, {
    method: 'PATCH',
    baseUrl: '',
    body,
  });
}

export function deleteAddress(id: string): Promise<void> {
  return apiCommand(`/me/addresses/${encodeURIComponent(id)}`, { method: 'DELETE', baseUrl: '' });
}

export function fetchMyReviews(page: number, signal?: AbortSignal): Promise<ReviewPage> {
  return apiRequest('/me/reviews', reviewPageSchema, {
    baseUrl: '',
    query: { page: String(page), pageSize: String(REVIEWS_PAGE_SIZE) },
    ...(signal ? { signal } : {}),
  });
}

export function updateReview(
  id: string,
  body: { rating: number; title: string; body: string },
): Promise<Review> {
  return apiRequest(`/reviews/${encodeURIComponent(id)}`, reviewSchema, {
    method: 'PATCH',
    baseUrl: '',
    body,
  });
}

export function deleteReview(id: string): Promise<void> {
  return apiCommand(`/reviews/${encodeURIComponent(id)}`, { method: 'DELETE', baseUrl: '' });
}
