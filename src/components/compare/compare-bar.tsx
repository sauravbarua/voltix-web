'use client';

import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { MAX_COMPARE } from '@/features/compare/selection';
import { clearCompare, useCompareSelection } from '@/features/compare/store';
import { routes } from '@/lib/routes';

/** A bar at the bottom of the page while some products are picked for comparison. */
export function CompareBar() {
  const selection = useCompareSelection();
  if (selection.length === 0) return null;
  const ready = selection.length >= 2;

  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex justify-center">
      <div
        role="region"
        aria-label="Produits à comparer"
        className="pointer-events-auto flex flex-wrap items-center justify-center gap-3 rounded-full bg-ink px-4 py-2 text-sm text-page shadow-xl"
      >
        <p className="font-bold">
          {selection.length} / {MAX_COMPARE} produit{selection.length > 1 ? 's' : ''} à comparer
        </p>
        {ready ? (
          <Button asChild size="sm" variant="primary">
            <Link href={routes.compare}>Comparer</Link>
          </Button>
        ) : (
          <span className="text-page/70">Ajoutez-en un autre pour comparer.</span>
        )}
        <button
          type="button"
          onClick={clearCompare}
          className="min-h-9 rounded-full px-3 font-bold hover:bg-white/20"
        >
          Vider
        </button>
      </div>
    </div>
  );
}
