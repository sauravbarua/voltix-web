import { apiRequest } from '@/lib/api/request';
import { productListQuery, type ProductListParams } from './query';
import {
  adminProductPageSchema,
  categoryOptionsSchema,
  statusResultSchema,
  type AdminProductPage,
  type CategoryOption,
  type ProductStatus,
} from './schemas';

/** Browser calls go through the Next.js proxy (baseUrl ''), like the other admin API files. */
const ADMIN_API = '/admin';

export function listAdminProducts(
  params: ProductListParams,
  signal?: AbortSignal,
): Promise<AdminProductPage> {
  return apiRequest(`${ADMIN_API}/products`, adminProductPageSchema, {
    baseUrl: '',
    query: productListQuery(params),
    ...(signal ? { signal } : {}),
  });
}

export function listAdminCategoryOptions(signal?: AbortSignal): Promise<CategoryOption[]> {
  return apiRequest(`${ADMIN_API}/categories`, categoryOptionsSchema, {
    baseUrl: '',
    ...(signal ? { signal } : {}),
  });
}

export async function changeProductStatus(id: string, status: ProductStatus): Promise<void> {
  await apiRequest(`${ADMIN_API}/products/${encodeURIComponent(id)}/status`, statusResultSchema, {
    baseUrl: '',
    method: 'POST',
    body: { status },
  });
}
