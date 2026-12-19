export const ADMIN_REVIEWS_PATH = '/admin/avis';
export const REVIEWS_PAGE_SIZE = 20;

export type Visibility = 'ALL' | 'PUBLISHED' | 'HIDDEN';

const URL_VALUE = { PUBLISHED: 'visibles', HIDDEN: 'masques' } as const;

interface ParamsReader {
  get(name: string): string | null;
}

export interface ReviewParams {
  visibility: Visibility;
  page: number;
}

/** URL: `?visibilite=masques&page=2`. Anything unreadable falls back to the defaults. */
export function parseReviewParams(params: ParamsReader): ReviewParams {
  const raw = params.get('visibilite');
  const visibility: Visibility =
    raw === URL_VALUE.PUBLISHED ? 'PUBLISHED' : raw === URL_VALUE.HIDDEN ? 'HIDDEN' : 'ALL';
  const number = Number(params.get('page'));
  const page = Number.isInteger(number) && number >= 1 && number <= 10_000 ? number : 1;
  return { visibility, page };
}

export function reviewsHref({ visibility, page }: ReviewParams): string {
  const params = new URLSearchParams();
  if (visibility !== 'ALL') params.set('visibilite', URL_VALUE[visibility]);
  if (page > 1) params.set('page', String(page));
  const search = params.toString();
  return search ? `${ADMIN_REVIEWS_PATH}?${search}` : ADMIN_REVIEWS_PATH;
}

/** The API's `status` filter, or null for every review. */
export const statusFilter = (visibility: Visibility): 'PUBLISHED' | 'HIDDEN' | null =>
  visibility === 'ALL' ? null : visibility;
