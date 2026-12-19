import { apiCommand, apiRequest } from '@/lib/api/request';

import { adminBrandListSchema, adminBrandSchema, type AdminBrand } from './schemas';

export interface CreateBrandInput {
  name: string;
  slug?: string;
  description?: string;
}

export interface UpdateBrandInput {
  name?: string;
  slug?: string;
  /** null clears the description. */
  description?: string | null;
}

const brandPath = (id: string): string => `/admin/brands/${encodeURIComponent(id)}`;

// All calls run in the browser, through the same-origin proxy (base URL '').
export function fetchBrands(signal?: AbortSignal): Promise<AdminBrand[]> {
  return apiRequest('/admin/brands', adminBrandListSchema, {
    baseUrl: '',
    ...(signal ? { signal } : {}),
  });
}

export function createBrand(input: CreateBrandInput): Promise<AdminBrand> {
  return apiRequest('/admin/brands', adminBrandSchema, {
    method: 'POST',
    baseUrl: '',
    body: input,
  });
}

export function updateBrand(id: string, input: UpdateBrandInput): Promise<AdminBrand> {
  return apiRequest(brandPath(id), adminBrandSchema, {
    method: 'PATCH',
    baseUrl: '',
    body: input,
  });
}

export function deleteBrand(id: string): Promise<void> {
  return apiCommand(brandPath(id), { method: 'DELETE', baseUrl: '' });
}

/** The logo is sent as multipart/form-data: one `image` file. */
export function uploadLogo(id: string, file: File): Promise<AdminBrand> {
  const form = new FormData();
  form.append('image', file);
  return apiRequest(`${brandPath(id)}/logo`, adminBrandSchema, {
    method: 'PUT',
    baseUrl: '',
    body: form,
  });
}

export function removeLogo(id: string): Promise<AdminBrand> {
  return apiRequest(`${brandPath(id)}/logo`, adminBrandSchema, {
    method: 'DELETE',
    baseUrl: '',
  });
}
