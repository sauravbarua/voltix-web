import { apiRequest } from '@/lib/api/request';

import { suggestionsSchema, type Suggestions } from './schemas';

/** Runs in the browser, through the same-origin proxy (base URL ''). */
export function fetchSuggestions(query: string, signal?: AbortSignal): Promise<Suggestions> {
  return apiRequest('/search/suggestions', suggestionsSchema, {
    baseUrl: '',
    query: { q: query },
    ...(signal ? { signal } : {}),
  });
}
