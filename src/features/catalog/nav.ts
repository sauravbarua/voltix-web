import { getCategoryTree } from '@/features/catalog/api';
import { ApiError } from '@/lib/api/errors';

export interface NavCategory {
  name: string;
  slug: string;
}

/** Top-level categories for the menus. A failed API call empties the menus, it never breaks the page. */
export async function getNavCategories(): Promise<NavCategory[]> {
  try {
    const tree = await getCategoryTree();
    return tree.items.map(({ name, slug }) => ({ name, slug }));
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    console.error(`[menus] category request failed: ${error.code} (status ${error.status})`);
    return [];
  }
}
