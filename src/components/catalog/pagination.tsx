import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface PaginationProps {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
}

/** Up to `size` page numbers around the current page. */
export function pageWindow(page: number, totalPages: number, size = 5): number[] {
  const end = Math.min(totalPages, Math.max(1, page - Math.floor(size / 2)) + size - 1);
  const start = Math.max(1, end - size + 1);
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

const stepClass =
  'inline-flex min-h-11 items-center gap-1.5 rounded-full border-[1.5px] border-ink px-4 text-sm font-bold';

export function Pagination({ page, totalPages, hrefFor }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-between gap-3 sm:justify-center"
    >
      {page > 1 ? (
        <Link
          href={hrefFor(page - 1)}
          rel="prev"
          className={cn(stepClass, 'hover:bg-ink hover:text-page')}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          <span>Précédent</span>
        </Link>
      ) : (
        <span aria-disabled="true" className={cn(stepClass, 'opacity-40')}>
          <ChevronLeft className="size-4" aria-hidden="true" />
          <span>Précédent</span>
        </span>
      )}
      <p className="text-sm font-bold sm:hidden">
        Page {page} sur {totalPages}
      </p>
      <ol className="hidden items-center gap-1 sm:flex">
        {pageWindow(page, totalPages).map((number) => (
          <li key={number}>
            <Link
              href={hrefFor(number)}
              aria-label={`Page ${number}`}
              aria-current={number === page ? 'page' : undefined}
              className={cn(
                'flex size-11 items-center justify-center rounded-full text-sm font-bold',
                number === page ? 'bg-ink text-page' : 'hover:bg-soft',
              )}
            >
              {number}
            </Link>
          </li>
        ))}
      </ol>
      {page < totalPages ? (
        <Link
          href={hrefFor(page + 1)}
          rel="next"
          className={cn(stepClass, 'hover:bg-ink hover:text-page')}
        >
          <span>Suivant</span>
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      ) : (
        <span aria-disabled="true" className={cn(stepClass, 'opacity-40')}>
          <span>Suivant</span>
          <ChevronRight className="size-4" aria-hidden="true" />
        </span>
      )}
    </nav>
  );
}
