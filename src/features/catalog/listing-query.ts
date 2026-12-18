import type { AppliedFilter, CategoryTreeNode } from './listing-schemas';

/*
 * The listing state lives in the URL and uses the API's own parameter names
 * (prices are in cents there). Everything here is pure, so the client form can use it too.
 */

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Nouveautés' },
  { value: 'price_asc', label: 'Prix croissant' },
  { value: 'price_desc', label: 'Prix décroissant' },
  { value: 'rating_desc', label: 'Meilleures notes' },
] as const;

export type ListingSort = (typeof SORT_OPTIONS)[number]['value'] | 'relevance';
export const DEFAULT_SORT: ListingSort = 'newest';
export const PAGE_SIZE = 24;
export const MIN_RATINGS = [4, 3, 2] as const;
export type MinRating = (typeof MIN_RATINGS)[number];

export interface ListingParams {
  brand: string | null;
  category: string | null;
  minPriceCents: number | null;
  maxPriceCents: number | null;
  inStock: boolean;
  onSale: boolean;
  minRating: MinRating | null;
  sort: ListingSort;
  page: number;
  /** The search text; only the search page sets it. */
  q?: string | null | undefined;
}

export const EMPTY_PARAMS: ListingParams = {
  brand: null,
  category: null,
  minPriceCents: null,
  maxPriceCents: null,
  inStock: false,
  onSale: false,
  minRating: null,
  sort: DEFAULT_SORT,
  page: 1,
};

export type RawSearchParams = Record<string, string | string[] | undefined>;

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_CENTS = 100_000_000;
const MAX_PAGE = 1000;

function first(raw: RawSearchParams, key: string): string | undefined {
  const value = raw[key];
  return Array.isArray(value) ? value[0] : value;
}

function parseSlug(value: string | undefined): string | null {
  const slug = value?.split(',')[0]?.trim();
  return slug !== undefined && slug.length <= 100 && SLUG.test(slug) ? slug : null;
}

function parseCents(value: string | undefined): number | null {
  if (value === undefined || !/^\d{1,9}$/.test(value)) return null;
  const cents = Number(value);
  return cents <= MAX_CENTS ? cents : null;
}

function parseRating(value: string | undefined): MinRating | null {
  return MIN_RATINGS.find((rating) => String(rating) === value) ?? null;
}

export function parseSort(value: string | undefined): ListingSort {
  return SORT_OPTIONS.find((option) => option.value === value)?.value ?? DEFAULT_SORT;
}

function parsePage(value: string | undefined): number {
  if (value === undefined || !/^\d{1,4}$/.test(value)) return 1;
  const page = Number(value);
  return page >= 1 && page <= MAX_PAGE ? page : 1;
}

/** Reads a query string leniently: anything invalid falls back to "no filter". */
export function parseListingParams(raw: RawSearchParams): ListingParams {
  const minPriceCents = parseCents(first(raw, 'minPrice'));
  let maxPriceCents = parseCents(first(raw, 'maxPrice'));
  if (minPriceCents !== null && maxPriceCents !== null && minPriceCents > maxPriceCents) {
    maxPriceCents = null;
  }
  return {
    brand: parseSlug(first(raw, 'brand')),
    category: parseSlug(first(raw, 'category')),
    minPriceCents,
    maxPriceCents,
    inStock: first(raw, 'inStock') === 'true',
    onSale: first(raw, 'onSale') === 'true',
    minRating: parseRating(first(raw, 'minRating')),
    sort: parseSort(first(raw, 'sort')),
    page: parsePage(first(raw, 'page')),
  };
}

/** The browser query string; defaults are left out so URLs stay short. */
export function toQueryString(params: ListingParams): string {
  const search = new URLSearchParams();
  if (params.q) search.set('q', params.q);
  if (params.brand) search.set('brand', params.brand);
  if (params.category) search.set('category', params.category);
  if (params.minPriceCents !== null) search.set('minPrice', String(params.minPriceCents));
  if (params.maxPriceCents !== null) search.set('maxPrice', String(params.maxPriceCents));
  if (params.inStock) search.set('inStock', 'true');
  if (params.minRating !== null) search.set('minRating', String(params.minRating));
  if (params.onSale) search.set('onSale', 'true');
  if (params.sort !== (params.q ? 'relevance' : DEFAULT_SORT)) search.set('sort', params.sort);
  if (params.page > 1) search.set('page', String(params.page));
  return search.toString();
}

/** A link to the same listing with some parameters changed. A change goes back to page 1. */
export function listingHref(
  pathname: string,
  params: ListingParams,
  patch: Partial<ListingParams> = {},
): string {
  const next: ListingParams = { ...params, ...patch };
  if (!('page' in patch)) next.page = 1;
  const query = toQueryString(next);
  return query ? `${pathname}?${query}` : pathname;
}

export function clearFilters(params: ListingParams): ListingParams {
  return { ...EMPTY_PARAMS, sort: params.sort, ...(params.q ? { q: params.q } : {}) };
}

/** What a "remove this filter" chip changes. `key` is the API's `appliedFilters[].key`. */
export function removeFilterPatch(filter: AppliedFilter): Partial<ListingParams> {
  switch (filter.key) {
    case 'brand':
      return { brand: null };
    case 'category':
      return { category: null };
    case 'minPrice':
      return { minPriceCents: null };
    case 'maxPrice':
      return { maxPriceCents: null };
    case 'inStock':
      return { inStock: false };
    case 'minRating':
      return { minRating: null };
    case 'onSale':
      return { onSale: false };
    default:
      return {};
  }
}

/** The query sent to GET /products. A fixed category or brand (from the route) wins over the URL. */
export function apiQuery(
  params: ListingParams,
  fixed: { category?: string; brand?: string },
): Record<string, string> {
  const query: Record<string, string> = { pageSize: String(PAGE_SIZE) };
  const brand = fixed.brand ?? params.brand;
  const category = fixed.category ?? params.category;
  if (brand) query.brand = brand;
  if (category) query.category = category;
  if (params.minPriceCents !== null) query.minPrice = String(params.minPriceCents);
  if (params.maxPriceCents !== null) query.maxPrice = String(params.maxPriceCents);
  if (params.inStock) query.inStock = 'true';
  if (params.onSale) query.onSale = 'true';
  if (params.minRating !== null) query.minRating = String(params.minRating);
  if (params.q) query.q = params.q;
  // With a search text the API defaults to relevance, so the sort is always sent.
  if (params.q || params.sort !== DEFAULT_SORT) query.sort = params.sort;
  if (params.page > 1) query.page = String(params.page);
  return query;
}

export function totalPagesOf(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / pageSize));
}

export type EurosInput = { valid: true; cents: number | null } | { valid: false };

/** Reads what a shopper typed in a price field: "300", "1 299,90", or nothing. */
export function parseEuros(text: string): EurosInput {
  const compact = text.replace(/\s/g, '');
  if (compact === '') return { valid: true, cents: null };
  if (!/^\d{1,6}(?:[.,]\d{1,2})?$/.test(compact)) return { valid: false };
  return { valid: true, cents: Math.round(Number(compact.replace(',', '.')) * 100) };
}

export function centsToEuros(cents: number | null): string {
  if (cents === null) return '';
  return cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2).replace('.', ',');
}

export interface CategoryOption {
  slug: string;
  name: string;
  depth: number;
}

/** The category tree as one indented list, for the radio group. */
export function flattenCategories(nodes: readonly CategoryTreeNode[], depth = 0): CategoryOption[] {
  return nodes.flatMap((node) => [
    { slug: node.slug, name: node.name, depth },
    ...flattenCategories(node.children, depth + 1),
  ]);
}

/** Only offered (and only valid) when there is a search text. */
export const RELEVANCE_OPTION = { value: 'relevance', label: 'Pertinence' } as const;

/** The sort of a search: no or unknown value means relevance. */
export function resolveSearchSort(value: string | undefined): ListingSort {
  return SORT_OPTIONS.find((option) => option.value === value)?.value ?? 'relevance';
}

/** What a value of the sort menu means; "relevance" is not known to parseSort. */
export function sortFromValue(value: string): ListingSort {
  return value === 'relevance' ? 'relevance' : parseSort(value);
}
