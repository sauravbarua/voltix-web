import type { RawSearchParams } from './listing-query';
import { productPath } from './paths';

export const REVIEW_PAGE_SIZE = 5;

export const REVIEW_SORT_OPTIONS = [
  { value: 'newest', label: 'Plus récents' },
  { value: 'oldest', label: 'Plus anciens' },
  { value: 'rating_desc', label: 'Mieux notés' },
  { value: 'rating_asc', label: 'Moins bien notés' },
] as const;

export type ReviewSort = (typeof REVIEW_SORT_OPTIONS)[number]['value'];
export const RATING_FILTERS = [5, 4, 3, 2, 1] as const;
export type RatingFilter = (typeof RATING_FILTERS)[number];

export interface ReviewsParams {
  sort: ReviewSort;
  rating: RatingFilter | null;
  page: number;
}

export const DEFAULT_REVIEWS_PARAMS: ReviewsParams = { sort: 'newest', rating: null, page: 1 };

function first(raw: RawSearchParams, key: string): string | undefined {
  const value = raw[key];
  return Array.isArray(value) ? value[0] : value;
}

/** Reads the review state of the product page from the URL (avisTri, avisNote, avisPage). */
export function parseReviewsParams(raw: RawSearchParams): ReviewsParams {
  const pageText = first(raw, 'avisPage');
  const page = pageText !== undefined && /^\d{1,4}$/.test(pageText) ? Number(pageText) : 1;
  return {
    sort:
      REVIEW_SORT_OPTIONS.find((option) => option.value === first(raw, 'avisTri'))?.value ??
      DEFAULT_REVIEWS_PARAMS.sort,
    rating: RATING_FILTERS.find((rating) => String(rating) === first(raw, 'avisNote')) ?? null,
    page: page >= 1 ? page : 1,
  };
}

/** A link to the same product with other review settings. A change goes back to page 1. */
export function reviewsHref(
  slug: string,
  params: ReviewsParams,
  patch: Partial<ReviewsParams> = {},
): string {
  const next: ReviewsParams = { ...params, ...patch };
  if (!('page' in patch)) next.page = 1;
  const search = new URLSearchParams();
  if (next.sort !== DEFAULT_REVIEWS_PARAMS.sort) search.set('avisTri', next.sort);
  if (next.rating !== null) search.set('avisNote', String(next.rating));
  if (next.page > 1) search.set('avisPage', String(next.page));
  const query = search.toString();
  return `${productPath(slug)}${query ? `?${query}` : ''}#avis`;
}

export function apiReviewsQuery(params: ReviewsParams): Record<string, string> {
  const query: Record<string, string> = {
    pageSize: String(REVIEW_PAGE_SIZE),
    sort: params.sort,
  };
  if (params.rating !== null) query.rating = String(params.rating);
  if (params.page > 1) query.page = String(params.page);
  return query;
}
