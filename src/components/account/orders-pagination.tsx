import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';

import { routes } from '@/lib/routes';

const hrefFor = (page: number): string =>
  page <= 1 ? routes.orders : `${routes.orders}?page=${page}`;

/** Every page up to 7, otherwise the first, the last and the neighbours of the current one. */
function pageWindow(page: number, total: number): (number | 'gap')[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const wanted = new Set([1, total, page - 1, page, page + 1]);
  const pages = [...wanted].filter((value) => value >= 1 && value <= total).sort((a, b) => a - b);
  const result: (number | 'gap')[] = [];
  pages.forEach((value, index) => {
    const previous = pages[index - 1];
    if (previous !== undefined && value - previous > 1) result.push('gap');
    result.push(value);
  });
  return result;
}

const EDGE =
  'inline-flex min-h-11 items-center gap-1.5 rounded-full border-[1.5px] border-ink px-4 text-sm font-bold';

export function OrdersPagination({ page, totalPages }: { page: number; totalPages: number }) {
  if (totalPages <= 1) return null;
  return (
    <nav
      aria-label="Pagination"
      className="mt-8 flex items-center justify-between gap-3 sm:justify-center"
    >
      {page > 1 ? (
        <Link
          href={hrefFor(page - 1)}
          rel="prev"
          className={`${EDGE} hover:bg-ink hover:text-page`}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          <span>Précédent</span>
        </Link>
      ) : (
        <span aria-disabled="true" className={`${EDGE} opacity-40`}>
          <ChevronLeft className="size-4" aria-hidden="true" />
          <span>Précédent</span>
        </span>
      )}
      <p className="text-sm font-bold sm:hidden">
        Page {page} sur {totalPages}
      </p>
      <ol className="hidden items-center gap-1 sm:flex">
        {pageWindow(page, totalPages).map((entry, index) =>
          entry === 'gap' ? (
            <li key={`gap-${index}`} aria-hidden="true" className="px-1 text-muted">
              …
            </li>
          ) : (
            <li key={entry}>
              <Link
                href={hrefFor(entry)}
                aria-label={`Page ${entry}`}
                aria-current={entry === page ? 'page' : undefined}
                className={`flex size-11 items-center justify-center rounded-full text-sm font-bold ${
                  entry === page ? 'bg-ink text-page' : 'hover:bg-soft'
                }`}
              >
                {entry}
              </Link>
            </li>
          ),
        )}
      </ol>
      {page < totalPages ? (
        <Link
          href={hrefFor(page + 1)}
          rel="next"
          className={`${EDGE} hover:bg-ink hover:text-page`}
        >
          <span>Suivant</span>
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      ) : (
        <span aria-disabled="true" className={`${EDGE} opacity-40`}>
          <span>Suivant</span>
          <ChevronRight className="size-4" aria-hidden="true" />
        </span>
      )}
    </nav>
  );
}
