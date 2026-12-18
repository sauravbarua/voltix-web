'use client';

import { ChevronDown } from 'lucide-react';
import { useRouter } from 'next/navigation';
import {
  RATING_FILTERS,
  REVIEW_SORT_OPTIONS,
  reviewsHref,
  type ReviewsParams,
} from '@/features/catalog/reviews-query';

interface ReviewFiltersProps {
  slug: string;
  params: ReviewsParams;
}

const selectClass =
  'min-h-11 w-full appearance-none rounded-lg border-[1.5px] border-ink/30 bg-white pl-3 pr-10 text-sm focus:border-ink';

export function ReviewFilters({ slug, params }: ReviewFiltersProps) {
  const router = useRouter();
  const go = (patch: Partial<ReviewsParams>) =>
    router.push(reviewsHref(slug, params, patch), { scroll: false });

  return (
    <div className="mb-2 flex flex-wrap items-end gap-3">
      <div className="flex min-w-44 flex-col gap-1.5">
        <label htmlFor="av-tri" className="text-sm font-bold">
          Trier par
        </label>
        <div className="relative">
          <select
            id="av-tri"
            value={params.sort}
            onChange={(event) => {
              const option = REVIEW_SORT_OPTIONS.find((item) => item.value === event.target.value);
              if (option) go({ sort: option.value });
            }}
            className={selectClass}
          >
            {REVIEW_SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 size-5 -translate-y-1/2"
            aria-hidden="true"
          />
        </div>
      </div>
      <div className="flex min-w-44 flex-col gap-1.5">
        <label htmlFor="av-note" className="text-sm font-bold">
          Filtrer par note
        </label>
        <div className="relative">
          <select
            id="av-note"
            value={params.rating === null ? '' : String(params.rating)}
            onChange={(event) =>
              go({
                rating:
                  RATING_FILTERS.find((rating) => String(rating) === event.target.value) ?? null,
              })
            }
            className={selectClass}
          >
            <option value="">Toutes les notes</option>
            {RATING_FILTERS.map((rating) => (
              <option key={rating} value={rating}>
                {rating} étoile{rating > 1 ? 's' : ''}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 size-5 -translate-y-1/2"
            aria-hidden="true"
          />
        </div>
      </div>
    </div>
  );
}
