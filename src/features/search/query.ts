export const MIN_QUERY_LENGTH = 2;
export const MAX_QUERY_LENGTH = 100;

/** The search text as the API wants it: single spaces, trimmed, at most 100 characters. */
export function normalizeQuery(value: string | null | undefined): string | null {
  const text = (value ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_QUERY_LENGTH).trim();
  return text === '' ? null : text;
}

export const isSearchable = (query: string | null): query is string =>
  query !== null && query.length >= MIN_QUERY_LENGTH;
