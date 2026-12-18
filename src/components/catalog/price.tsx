import { formatEuros } from '@/lib/format';
import { cn } from '@/lib/utils';

interface PriceProps {
  cents: number;
  compareAtCents: number | null;
  /** True when the product has several prices and `cents` is the lowest. */
  from?: boolean;
}

export function Price({ cents, compareAtCents, from = false }: PriceProps) {
  const previous = compareAtCents !== null && compareAtCents > cents ? compareAtCents : null;

  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1" data-component="price">
      {from ? <span className="text-sm text-muted">À partir de</span> : null}
      <span
        className={cn('font-display text-xl font-extrabold', previous !== null && 'text-accent')}
      >
        {formatEuros(cents)}
      </span>
      {previous !== null ? (
        <>
          <s className="text-sm text-muted">
            <span className="sr-only">Ancien prix : </span>
            {formatEuros(previous)}
          </s>
          <span className="rounded-md bg-accent px-1.5 py-0.5 text-xs font-bold uppercase tracking-wide text-white">
            Promo
          </span>
        </>
      ) : null}
    </div>
  );
}
