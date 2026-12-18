import { ApiError } from '@/lib/api/errors';
import { apiRequest } from '@/lib/api/request';
import { getEnv } from '@/lib/env';
import {
  brandsSchema,
  categoryDetailSchema,
  categoryTreeSchema,
  listingSchema,
} from './listing-schemas';
import { productDetailSchema, relatedSchema, reviewsSchema } from './product-schemas';
import { brandSummarySchema } from './schemas';

export const CATALOG_REVALIDATE_SECONDS = 60;

export function options() {
  return { baseUrl: getEnv().API_URL, next: { revalidate: CATALOG_REVALIDATE_SECONDS } };
}

export const getListing = (query: Record<string, string>) =>
  apiRequest('/products', listingSchema, { ...options(), query });

export const getCategoryTree = () => apiRequest('/categories/tree', categoryTreeSchema, options());

export const getCategory = (slug: string) =>
  apiRequest(`/categories/${encodeURIComponent(slug)}`, categoryDetailSchema, options());

export const getBrands = () => apiRequest('/brands', brandsSchema, options());

export const getBrand = (slug: string) =>
  apiRequest(`/brands/${encodeURIComponent(slug)}`, brandSummarySchema, options());

export const getProduct = (slug: string) =>
  apiRequest(`/products/${encodeURIComponent(slug)}`, productDetailSchema, options());

export const getReviews = (slug: string, query: Record<string, string>) =>
  apiRequest(`/products/${encodeURIComponent(slug)}/reviews`, reviewsSchema, {
    ...options(),
    query,
  });

export const getRelated = (slug: string) =>
  apiRequest(`/products/${encodeURIComponent(slug)}/related`, relatedSchema, options());

/** An unknown slug answers 404; pages turn that into `null`, any other failure is rethrown. */
export async function orNull<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export const findCategory = (slug: string) => orNull(getCategory(slug));
export const findBrand = (slug: string) => orNull(getBrand(slug));
export const findProduct = (slug: string) => orNull(getProduct(slug));
