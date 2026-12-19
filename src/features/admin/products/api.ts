import { apiRequest, apiCommand } from '@/lib/api/request';
import type { CreateProductBody, UpdateProductBody } from './product-form';
import { productListQuery, type ProductListParams } from './query';
import {
  adminAttributeListSchema,
  adminProductPageSchema,
  adminProductSchema,
  brandOptionsSchema,
  categoryOptionsSchema,
  statusResultSchema,
  type AdminProduct,
  type AdminProductPage,
  type AttributeDef,
  type BrandChoice,
  type CategoryOption,
  type ProductStatus,
  adminImageSchema,
} from './schemas';
import type { UpdateVariantBody, VariantBody } from './variant-form';

/** Browser calls go through the Next.js proxy (baseUrl ''), like the other admin API files. */
const ADMIN_API = '/admin';

const productPath = (id: string): string => `${ADMIN_API}/products/${encodeURIComponent(id)}`;
const withSignal = (signal: AbortSignal | undefined): { signal?: AbortSignal } =>
  signal ? { signal } : {};

export function listAdminProducts(
  params: ProductListParams,
  signal?: AbortSignal,
): Promise<AdminProductPage> {
  return apiRequest(`${ADMIN_API}/products`, adminProductPageSchema, {
    baseUrl: '',
    query: productListQuery(params),
    ...withSignal(signal),
  });
}

export function listAdminCategoryOptions(signal?: AbortSignal): Promise<CategoryOption[]> {
  return apiRequest(`${ADMIN_API}/categories`, categoryOptionsSchema, {
    baseUrl: '',
    ...withSignal(signal),
  });
}

export async function changeProductStatus(id: string, status: ProductStatus): Promise<void> {
  await apiRequest(`${productPath(id)}/status`, statusResultSchema, {
    baseUrl: '',
    method: 'POST',
    body: { status },
  });
}

export function getAdminProduct(id: string, signal?: AbortSignal): Promise<AdminProduct> {
  return apiRequest(productPath(id), adminProductSchema, { baseUrl: '', ...withSignal(signal) });
}

export function listAdminBrandOptions(signal?: AbortSignal): Promise<BrandChoice[]> {
  return apiRequest(`${ADMIN_API}/brands`, brandOptionsSchema, {
    baseUrl: '',
    ...withSignal(signal),
  });
}

export function listCategoryAttributes(
  categoryId: string,
  signal?: AbortSignal,
): Promise<AttributeDef[]> {
  return apiRequest(
    `${ADMIN_API}/categories/${encodeURIComponent(categoryId)}/attributes`,
    adminAttributeListSchema,
    {
      baseUrl: '',
      ...withSignal(signal),
    },
  );
}

export function createProduct(body: CreateProductBody): Promise<AdminProduct> {
  return apiRequest(`${ADMIN_API}/products`, adminProductSchema, {
    baseUrl: '',
    method: 'POST',
    body,
  });
}

export function updateProduct(id: string, body: UpdateProductBody): Promise<AdminProduct> {
  return apiRequest(productPath(id), adminProductSchema, { baseUrl: '', method: 'PATCH', body });
}

/** Unlike changeProductStatus, this returns the whole product, for the edit page. */
export function setProductStatus(id: string, status: ProductStatus): Promise<AdminProduct> {
  return apiRequest(`${productPath(id)}/status`, adminProductSchema, {
    baseUrl: '',
    method: 'POST',
    body: { status },
  });
}

/** Both variant routes answer with the whole product. */
export function addVariant(productId: string, body: VariantBody): Promise<AdminProduct> {
  return apiRequest(`${productPath(productId)}/variants`, adminProductSchema, {
    baseUrl: '',
    method: 'POST',
    body,
  });
}

export function updateVariant(variantId: string, body: UpdateVariantBody): Promise<AdminProduct> {
  return apiRequest(`${ADMIN_API}/variants/${encodeURIComponent(variantId)}`, adminProductSchema, {
    baseUrl: '',
    method: 'PATCH',
    body,
  });
}

/** The image is a multipart body: the file plus a JSON `data` field (see `toImageFormData`). */
export function uploadProductImage(productId: string, form: FormData) {
  return apiRequest(`${ADMIN_API}/products/${productId}/images`, adminImageSchema, {
    method: 'POST',
    body: form,
  });
}

export function deleteProductImage(imageId: string) {
  return apiCommand(`${ADMIN_API}/images/${imageId}`, { method: 'DELETE' });
}
