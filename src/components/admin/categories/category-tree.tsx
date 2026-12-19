import { ArrowDown, ArrowUp, Folder, Image as ImageIcon, Pencil, Plus, Trash2 } from 'lucide-react';

import { MAX_DEPTH, type CategoryNode } from '@/features/admin/categories/tree';
import type { AdminCategory } from '@/features/admin/categories/schemas';
import { cn } from '@/lib/utils';

export interface CategoryTreeProps {
  tree: readonly CategoryNode[];
  selectedId: string | null;
  /** True while a move is being saved. */
  busy: boolean;
  onSelect: (id: string) => void;
  onMove: (id: string, direction: 'up' | 'down') => void;
  onAdd: (parentId: string) => void;
  onEdit: (category: AdminCategory) => void;
  onDelete: (category: AdminCategory) => void;
}

const ICON_BUTTON =
  'flex size-11 items-center justify-center rounded-lg hover:bg-soft disabled:pointer-events-none disabled:opacity-40';

function Branch({ nodes, ...props }: CategoryTreeProps & { nodes: readonly CategoryNode[] }) {
  const { selectedId, busy, onSelect, onMove, onAdd, onEdit, onDelete } = props;
  return (
    <ul className="flex flex-col gap-1">
      {nodes.map((node, index) => {
        const { category } = node;
        const selected = category.id === selectedId;
        return (
          <li key={category.id}>
            <div
              className={cn(
                'flex flex-wrap items-center gap-2 rounded-xl px-2 py-1 hover:bg-page',
                selected && 'bg-page',
              )}
            >
              <button
                type="button"
                aria-current={selected ? 'true' : undefined}
                onClick={() => onSelect(category.id)}
                className="flex min-h-11 flex-1 items-center gap-2 text-left font-bold"
              >
                <Folder className="size-4 shrink-0" aria-hidden="true" />
                {category.name}
                {category.isActive ? null : (
                  <span className="rounded-full bg-soft px-2 py-0.5 text-[12px] font-bold text-neutral-ink">
                    Inactive
                  </span>
                )}
              </button>
              <span className="flex">
                <button
                  type="button"
                  aria-label={`Monter ${category.name}`}
                  disabled={busy || index === 0}
                  onClick={() => onMove(category.id, 'up')}
                  className={ICON_BUTTON}
                >
                  <ArrowUp className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`Descendre ${category.name}`}
                  disabled={busy || index === nodes.length - 1}
                  onClick={() => onMove(category.id, 'down')}
                  className={ICON_BUTTON}
                >
                  <ArrowDown className="size-4" aria-hidden="true" />
                </button>
                {node.depth < MAX_DEPTH ? (
                  <button
                    type="button"
                    aria-label={`Ajouter une sous-catégorie à ${category.name}`}
                    onClick={() => onAdd(category.id)}
                    className={ICON_BUTTON}
                  >
                    <Plus className="size-4" aria-hidden="true" />
                  </button>
                ) : null}
                <button
                  type="button"
                  aria-label={`Modifier la catégorie ${category.name}`}
                  onClick={() => onEdit(category)}
                  className={ICON_BUTTON}
                >
                  <Pencil className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`Changer l’image de ${category.name}`}
                  onClick={() => onEdit(category)}
                  className={ICON_BUTTON}
                >
                  <ImageIcon className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`Supprimer ${category.name}`}
                  onClick={() => onDelete(category)}
                  className={cn(ICON_BUTTON, 'text-bad-ink hover:bg-bad-bg')}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </span>
            </div>
            {node.children.length > 0 ? (
              <div className="ml-5 mt-1 border-l border-line pl-2">
                <Branch nodes={node.children} {...props} />
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

export function CategoryTree(props: CategoryTreeProps) {
  return (
    <nav aria-label="Arborescence des catégories">
      <Branch nodes={props.tree} {...props} />
    </nav>
  );
}
