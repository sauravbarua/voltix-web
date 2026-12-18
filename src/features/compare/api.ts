import { apiRequest } from '@/lib/api/request';

import { compareSchema, type Compare } from './schemas';

/** Two or three slugs of one category; runs in the browser, through the proxy. */
export function fetchCompare(slugs: readonly string[], signal?: AbortSignal): Promise<Compare> {
  return apiRequest('/products/compare', compareSchema, {
    baseUrl: '',
    query: { slugs: slugs.join(',') },
    ...(signal ? { signal } : {}),
  });
}
