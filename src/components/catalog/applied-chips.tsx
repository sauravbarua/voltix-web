import { X } from 'lucide-react';
import Link from 'next/link';
import type { AppliedFilter } from '@/features/catalog/listing-schemas';

interface AppliedChipsProps {
  chips: AppliedFilter[];
  hrefFor: (chip: AppliedFilter) => string;
  clearHref: string;
}

export function AppliedChips({ chips, hrefFor, clearHref }: AppliedChipsProps) {
  if (chips.length === 0) return null;

  return (
    <div className="mb-5 flex flex-wrap items-center gap-3">
      <ul className="flex flex-wrap gap-2" aria-label="Filtres appliqués">
        {chips.map((chip) => (
          <li key={`${chip.key}:${chip.value}`}>
            <Link
              href={hrefFor(chip)}
              scroll={false}
              aria-label={`Retirer le filtre : ${chip.label}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink pl-4 pr-3 text-sm font-bold text-page hover:bg-black"
            >
              {chip.label}
              <X className="size-4" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href={clearHref}
        scroll={false}
        className="inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4 hover:text-accent"
      >
        Tout effacer
      </Link>
    </div>
  );
}
