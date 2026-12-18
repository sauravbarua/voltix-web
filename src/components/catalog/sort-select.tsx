'use client';

import { ChevronDown } from 'lucide-react';
import { useRouter } from 'next/navigation';
import {
  RELEVANCE_OPTION,
  SORT_OPTIONS,
  listingHref,
  sortFromValue,
  type ListingParams,
} from '@/features/catalog/listing-query';

interface SortSelectProps {
  pathname: string;
  params: ListingParams;
}

export function SortSelect({ pathname, params }: SortSelectProps) {
  const router = useRouter();
  const options = params.q ? [RELEVANCE_OPTION, ...SORT_OPTIONS] : SORT_OPTIONS;

  return (
    <div className="flex flex-1 flex-col gap-1.5 sm:w-60 sm:flex-none">
      <label htmlFor="tri" className="text-sm font-bold">
        Trier par
      </label>
      <div className="relative">
        <select
          id="tri"
          name="tri"
          value={params.sort}
          onChange={(event) =>
            router.push(
              listingHref(pathname, params, { sort: sortFromValue(event.target.value) }),
              {
                scroll: false,
              },
            )
          }
          className="min-h-[52px] w-full appearance-none rounded-full border-[1.5px] border-ink/30 bg-white pl-5 pr-12 text-base focus:border-ink"
        >
          {options.map((option) => (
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
  );
}
