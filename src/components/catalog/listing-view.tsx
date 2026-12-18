import { SearchX } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { AppliedChips } from '@/components/catalog/applied-chips';
import { FiltersDrawer } from '@/components/catalog/filters-drawer';
import { Pagination } from '@/components/catalog/pagination';
import { ProductCard } from '@/components/catalog/product-card';
import { SortSelect } from '@/components/catalog/sort-select';
import { EmptyPanel } from '@/components/home/panels';
import { Button } from '@/components/ui/button';
import {
  clearFilters,
  listingHref,
  removeFilterPatch,
  totalPagesOf,
  type ListingParams,
} from '@/features/catalog/listing-query';
import type { AppliedFilter, Listing } from '@/features/catalog/listing-schemas';

interface ListingViewProps {
  listing: Listing;
  params: ListingParams;
  pathname: string;
  /** The chips to show: the API's applied filters, minus the ones the route already fixes. */
  chips: AppliedFilter[];
  /** Called twice (sidebar and drawer) with a different prefix, so ids stay unique. */
  renderFilters: (idPrefix: string) => ReactNode;
}

export function countLabel(total: number): string {
  return `${total} produit${total > 1 ? 's' : ''}`;
}

export function ListingView({ listing, params, pathname, chips, renderFilters }: ListingViewProps) {
  const clearHref = listingHref(pathname, clearFilters(params));
  const totalPages = totalPagesOf(listing.total, listing.pageSize);

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr] lg:gap-10">
      <aside className="hidden lg:block" aria-label="Filtres">
        {renderFilters('side')}
      </aside>
      <div className="min-w-0">
        <AppliedChips
          chips={chips}
          hrefFor={(chip) => listingHref(pathname, params, removeFilterPatch(chip))}
          clearHref={clearHref}
        />
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <p className="font-bold" aria-live="polite">
            {countLabel(listing.total)}
          </p>
          <div className="flex w-full items-end gap-3 sm:w-auto">
            <FiltersDrawer count={chips.length} total={listing.total} clearHref={clearHref}>
              {renderFilters('drawer')}
            </FiltersDrawer>
            <SortSelect pathname={pathname} params={params} />
          </div>
        </div>

        {listing.items.length === 0 ? (
          <EmptyPanel
            icon={SearchX}
            title={
              chips.length > 0
                ? 'Aucun produit ne correspond à vos filtres'
                : 'Aucun produit pour le moment'
            }
            text={
              chips.length > 0
                ? 'Retirez un filtre ou élargissez la fourchette de prix pour voir plus de produits.'
                : 'Revenez bientôt : de nouveaux produits arrivent régulièrement.'
            }
          >
            {chips.length > 0 && (
              <Button asChild>
                <Link href={clearHref} scroll={false}>
                  Réinitialiser les filtres
                </Link>
              </Button>
            )}
          </EmptyPanel>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {listing.items.map((product) => (
              <li key={product.id} className="min-w-0">
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        )}

        <div className="mt-10">
          <Pagination
            page={listing.page}
            totalPages={totalPages}
            hrefFor={(page) => listingHref(pathname, params, { page })}
          />
        </div>
      </div>
    </div>
  );
}
