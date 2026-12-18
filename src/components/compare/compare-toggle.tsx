'use client';

import { toast } from 'sonner';

import { MAX_COMPARE } from '@/features/compare/selection';
import { toggleCompare, useCompareSelection } from '@/features/compare/store';

interface CompareToggleProps {
  slug: string;
  name: string;
}

export function CompareToggle({ slug, name }: CompareToggleProps) {
  const selection = useCompareSelection();
  const checked = selection.some((item) => item.slug === slug);

  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 text-sm font-medium text-muted hover:text-ink">
      <input
        type="checkbox"
        checked={checked}
        aria-label={`Comparer ${name}`}
        onChange={() => {
          if (toggleCompare({ slug, name }) === 'full') {
            toast.info(`Vous pouvez comparer ${MAX_COMPARE} produits au maximum.`);
          }
        }}
        className="size-4 accent-accent"
      />
      Comparer
    </label>
  );
}
