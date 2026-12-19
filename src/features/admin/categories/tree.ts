import type { AdminCategory } from './schemas';

/** A category is at most 3 levels deep: the API refuses a deeper one. */
export const MAX_DEPTH = 3;

export interface CategoryNode {
  category: AdminCategory;
  /** 1 for a top-level category. */
  depth: number;
  children: CategoryNode[];
}

export interface ParentOption {
  id: string;
  label: string;
}

export interface PositionChange {
  id: string;
  position: number;
}

const compare = (a: AdminCategory, b: AdminCategory): number =>
  a.position - b.position || a.name.localeCompare(b.name, 'fr');

export function buildTree(categories: readonly AdminCategory[]): CategoryNode[] {
  const ids = new Set(categories.map((category) => category.id));
  const branch = (parentId: string | null, depth: number): CategoryNode[] =>
    categories
      .filter((category) => category.parentId === parentId)
      .sort(compare)
      .map((category) => ({ category, depth, children: branch(category.id, depth + 1) }));
  // A category whose parent is missing from the list is shown at the top rather than lost.
  const roots = categories
    .filter((category) => category.parentId === null || !ids.has(category.parentId))
    .sort(compare);
  return roots.map((category) => ({ category, depth: 1, children: branch(category.id, 2) }));
}

/** The categories that can still receive a child, as "Parent › Child" labels. */
export function parentOptions(
  tree: readonly CategoryNode[],
  trail: readonly string[] = [],
): ParentOption[] {
  return tree.flatMap((node) => {
    const path = [...trail, node.category.name];
    const own = node.depth < MAX_DEPTH ? [{ id: node.category.id, label: path.join(' › ') }] : [];
    return [...own, ...parentOptions(node.children, path)];
  });
}

export const isLeaf = (categories: readonly AdminCategory[], id: string): boolean =>
  !categories.some((category) => category.parentId === id);

/**
 * The position changes that move a category one step among its siblings.
 * Two different positions are simply swapped; with ties the siblings are renumbered 0, 1, 2…
 */
export function moveChanges(
  categories: readonly AdminCategory[],
  id: string,
  direction: 'up' | 'down',
): PositionChange[] {
  const current = categories.find((category) => category.id === id);
  if (!current) return [];
  const siblings = categories
    .filter((category) => category.parentId === current.parentId)
    .sort(compare);
  const from = siblings.findIndex((category) => category.id === id);
  const to = direction === 'up' ? from - 1 : from + 1;
  const other = siblings[to];
  if (!other) return [];

  const distinct = new Set(siblings.map((category) => category.position)).size === siblings.length;
  if (distinct) {
    return [
      { id: current.id, position: other.position },
      { id: other.id, position: current.position },
    ];
  }
  const order = [...siblings];
  order[from] = other;
  order[to] = current;
  return order.flatMap((category, index) =>
    category.position === index ? [] : [{ id: category.id, position: index }],
  );
}
