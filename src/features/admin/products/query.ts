import { z } from 'zod';
import { ADMIN_PRODUCTS_PATH } from './paths';
import { productStatusSchema, type ProductStatus } from './schemas';

export const ADMIN_PRODUCTS_PAGE_SIZE = 20;
export const MAX_SEARCH_LENGTH = 100;
const MAX_PAGE = 10_000;

export interface ProductListParams {
  page: number;
  q: string | null;
  status: ProductStatus | null;
  categoryId: string | null;
}

interface ParamSource {
  get(name: string): string | null;
}

/** Collapses white space and trims; an empty search becomes null. */
export function cleanSearch(value: string | null | undefined): string | null {
  const text = (value ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_SEARCH_LENGTH).trim();
  return text === '' ? null : text;
}

/** Reads the URL. Anything invalid falls back to "no filter" instead of reaching the API. */
export function parseProductListParams(source: ParamSource): ProductListParams {
  const page = Number(source.get('page'));
  const status = productStatusSchema.safeParse(source.get('statut'));
  const category = z.uuid().safeParse(source.get('categorie'));
  return {
    page: Number.isInteger(page) && page >= 1 && page <= MAX_PAGE ? page : 1,
    q: cleanSearch(source.get('q')),
    status: status.success ? status.data : null,
    categoryId: category.success ? category.data : null,
  };
}

/** Query string for the API. Only defined values are sent. */
export function productListQuery(params: ProductListParams): Record<string, string | number> {
  const query: Record<string, string | number> = {
    page: params.page,
    pageSize: ADMIN_PRODUCTS_PAGE_SIZE,
  };
  if (params.q !== null) query.search = params.q;
  if (params.status !== null) query.status = params.status;
  if (params.categoryId !== null) query.categoryId = params.categoryId;
  return query;
}

/** URL query string (without "?"). Default values are left out, so the default view has none. */
export function productListSearch(params: ProductListParams): string {
  const search = new URLSearchParams();
  if (params.q !== null) search.set('q', params.q);
  if (params.status !== null) search.set('statut', params.status);
  if (params.categoryId !== null) search.set('categorie', params.categoryId);
  if (params.page > 1) search.set('page', String(params.page));
  return search.toString();
}

export function productListHref(params: ProductListParams): string {
  const search = productListSearch(params);
  return search === '' ? ADMIN_PRODUCTS_PATH : `${ADMIN_PRODUCTS_PATH}?${search}`;
}

/** Applies a change; the page goes back to 1 unless the change sets it. */
export function withParams(
  params: ProductListParams,
  patch: Partial<ProductListParams>,
): ProductListParams {
  const next = { ...params, ...patch };
  return 'page' in patch ? next : { ...next, page: 1 };
}
