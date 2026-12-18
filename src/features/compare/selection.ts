export const MAX_COMPARE = 3;

export interface CompareItem {
  slug: string;
  name: string;
}

export type ToggleResult = 'added' | 'removed' | 'full';

/** Reads the stored selection; anything unexpected gives an empty one. */
export function parseSelection(text: string | null): CompareItem[] {
  if (text === null) return [];
  try {
    const value: unknown = JSON.parse(text);
    if (!Array.isArray(value)) return [];
    const items: CompareItem[] = [];
    for (const entry of value as unknown[]) {
      if (typeof entry !== 'object' || entry === null) continue;
      const { slug, name } = entry as { slug?: unknown; name?: unknown };
      if (typeof slug !== 'string' || typeof name !== 'string' || slug === '') continue;
      if (items.some((item) => item.slug === slug)) continue;
      items.push({ slug, name });
    }
    return items.slice(0, MAX_COMPARE);
  } catch {
    return [];
  }
}

export function toggleItem(
  list: readonly CompareItem[],
  item: CompareItem,
): { list: CompareItem[]; result: ToggleResult } {
  if (list.some((entry) => entry.slug === item.slug)) {
    return { list: list.filter((entry) => entry.slug !== item.slug), result: 'removed' };
  }
  if (list.length >= MAX_COMPARE) return { list: [...list], result: 'full' };
  return { list: [...list, item], result: 'added' };
}
