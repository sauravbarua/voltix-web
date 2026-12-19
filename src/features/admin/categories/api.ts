import { apiCommand, apiRequest } from '@/lib/api/request';

import {
  adminAttributeListSchema,
  adminAttributeSchema,
  adminCategoryListSchema,
  adminCategorySchema,
  type AdminAttribute,
  type AdminCategory,
  type AttributeScope,
  type AttributeType,
} from './schemas';

export interface CreateCategoryInput {
  name: string;
  description?: string | null;
  parentId?: string | null;
  position?: number;
  isActive?: boolean;
}

export interface UpdateCategoryInput {
  name?: string;
  description?: string | null;
  position?: number;
  isActive?: boolean;
}

export interface CreateAttributeInput {
  key: string;
  label: string;
  type: AttributeType;
  scope: AttributeScope;
  groupLabel: string;
  unit?: string | null;
  isFilterable: boolean;
  isComparable: boolean;
  isHighlight: boolean;
  position: number;
  enumValues?: string[];
}

/** The key, the type and the scope never change after the creation. */
export interface UpdateAttributeInput {
  label?: string;
  groupLabel?: string;
  unit?: string | null;
  isFilterable?: boolean;
  isComparable?: boolean;
  isHighlight?: boolean;
  position?: number;
  enumValues?: string[];
}

const categoryPath = (id: string): string => `/admin/categories/${encodeURIComponent(id)}`;
const attributePath = (id: string): string => `/admin/attributes/${encodeURIComponent(id)}`;

// All calls run in the browser, through the same-origin proxy (base URL '').
export function fetchCategories(signal?: AbortSignal): Promise<AdminCategory[]> {
  return apiRequest('/admin/categories', adminCategoryListSchema, {
    baseUrl: '',
    ...(signal ? { signal } : {}),
  });
}

export function createCategory(input: CreateCategoryInput): Promise<AdminCategory> {
  return apiRequest('/admin/categories', adminCategorySchema, {
    method: 'POST',
    baseUrl: '',
    body: input,
  });
}

export function updateCategory(id: string, input: UpdateCategoryInput): Promise<AdminCategory> {
  return apiRequest(categoryPath(id), adminCategorySchema, {
    method: 'PATCH',
    baseUrl: '',
    body: input,
  });
}

export function deleteCategory(id: string): Promise<void> {
  return apiCommand(categoryPath(id), { method: 'DELETE', baseUrl: '' });
}

/** The image is sent as multipart/form-data: one `image` file. */
export function uploadCategoryImage(id: string, file: File): Promise<AdminCategory> {
  const form = new FormData();
  form.append('image', file);
  return apiRequest(`${categoryPath(id)}/image`, adminCategorySchema, {
    method: 'PUT',
    baseUrl: '',
    body: form,
  });
}

export function removeCategoryImage(id: string): Promise<AdminCategory> {
  return apiRequest(`${categoryPath(id)}/image`, adminCategorySchema, {
    method: 'DELETE',
    baseUrl: '',
  });
}

export function fetchAttributes(
  categoryId: string,
  signal?: AbortSignal,
): Promise<AdminAttribute[]> {
  return apiRequest(`${categoryPath(categoryId)}/attributes`, adminAttributeListSchema, {
    baseUrl: '',
    ...(signal ? { signal } : {}),
  });
}

export function createAttribute(
  categoryId: string,
  input: CreateAttributeInput,
): Promise<AdminAttribute> {
  return apiRequest(`${categoryPath(categoryId)}/attributes`, adminAttributeSchema, {
    method: 'POST',
    baseUrl: '',
    body: input,
  });
}

export function updateAttribute(id: string, input: UpdateAttributeInput): Promise<AdminAttribute> {
  return apiRequest(attributePath(id), adminAttributeSchema, {
    method: 'PATCH',
    baseUrl: '',
    body: input,
  });
}

export function deleteAttribute(id: string): Promise<void> {
  return apiCommand(attributePath(id), { method: 'DELETE', baseUrl: '' });
}
