import { SearchX } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Breadcrumb } from '@/components/catalog/breadcrumb';
import { FiltersForm } from '@/components/catalog/filters-form';
import { ListingView } from '@/components/catalog/listing-view';
import { PageShell } from '@/components/catalog/page-shell';
import { EmptyPanel, ErrorPanel } from '@/components/home/panels';
import { getCategoryTree, getListing } from '@/features/catalog/api';
import {
  apiQuery,
  flattenCategories,
  listingHref,
  parseListingParams,
  resolveSearchSort,
  totalPagesOf,
  type ListingParams,
  type RawSearchParams,
} from '@/features/catalog/listing-query';
import type { Listing } from '@/features/catalog/listing-schemas';
import { categoryPath } from '@/features/catalog/paths';
import { MIN_QUERY_LENGTH, isSearchable, normalizeQuery } from '@/features/search/query';
import { ApiError } from '@/lib/api/errors';
import { routes } from '@/lib/routes';

interface PageProps {
  searchParams: Promise<RawSearchParams>;
}

function firstValue(raw: RawSearchParams, key: string): string | undefined {
  const value = raw[key];
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const q = normalizeQuery(firstValue(await searchParams, 'q'));
  if (q === null) return { title: 'Tous les produits' };
  // Search results are not worth indexing.
  return { title: `Résultats pour « ${q} »`, robots: { index: false, follow: true } };
}

function Heading({ q, onSale }: { q: string | null; onSale: boolean }) {
  if (q === null) {
    return (
      <h1 className="text-4xl font-bold lg:text-[40px]">
        {onSale ? 'Promotions' : 'Tous les produits'}
      </h1>
    );
  }
  return (
    <>
      <h1 className="text-4xl font-bold lg:text-[40px]">Résultats pour « {q} »</h1>
      <p className="mt-1 text-muted">
        Recherche : <strong className="text-ink">{q}</strong>
      </p>
    </>
  );
}

export default async function SearchPage({ searchParams }: PageProps) {
  const raw = await searchParams;
  const q = normalizeQuery(firstValue(raw, 'q'));
  const crumbs = [
    { label: 'Accueil', href: routes.home },
    { label: 'Recherche', href: routes.search },
  ];

  if (q !== null && !isSearchable(q)) {
    return (
      <PageShell>
        <Breadcrumb items={crumbs} />
        <div className="mt-4">
          <h1 className="text-4xl font-bold lg:text-[40px]">Résultats de recherche</h1>
        </div>
        <p
          role="status"
          className="mt-6 flex items-center gap-2 rounded-2xl bg-info-bg p-4 font-bold text-info-ink"
        >
          {`Saisissez au moins ${MIN_QUERY_LENGTH} caractères.`}
        </p>
      </PageShell>
    );
  }

  const base = parseListingParams(raw);
  const params: ListingParams =
    q === null ? base : { ...base, q, sort: resolveSearchSort(firstValue(raw, 'sort')) };

  let listing: Listing;
  try {
    listing = await getListing(apiQuery(params, {}));
  } catch (error) {
    if (error instanceof ApiError) {
      return (
        <PageShell>
          <Breadcrumb items={crumbs} />
          <div className="mt-4">
            <Heading q={q} onSale={params.onSale} />
          </div>
          <ErrorPanel
            title="Impossible de charger les produits"
            text="Le service ne répond pas. Vos filtres sont conservés."
          />
        </PageShell>
      );
    }
    throw error;
  }

  const lastPage = totalPagesOf(listing.total, listing.pageSize);
  if (params.page > lastPage) redirect(listingHref(routes.search, params, { page: lastPage }));

  // The title already says what was searched.
  const chips = listing.appliedFilters.filter((filter) => filter.key !== 'q');
  const tree = await getCategoryTree().catch(() => null);

  return (
    <PageShell>
      <Breadcrumb items={crumbs} />
      <div className="mt-4">
        <Heading q={q} onSale={params.onSale} />
      </div>

      {q !== null && listing.total === 0 && chips.length === 0 ? (
        <div className="mt-8 flex flex-col gap-8">
          <EmptyPanel
            icon={SearchX}
            title={`Aucun résultat pour « ${q} »`}
            text="Vérifiez l’orthographe ou essayez des termes plus généraux, comme le nom d’une marque ou d’une catégorie."
          />
          {tree !== null && tree.items.length > 0 ? (
            <section aria-labelledby="popular-categories">
              <h2 id="popular-categories" className="mb-3 text-xl font-bold">
                Catégories populaires
              </h2>
              <ul className="flex flex-wrap gap-2">
                {tree.items.slice(0, 8).map((node) => (
                  <li key={node.id}>
                    <Link
                      href={categoryPath(node.slug)}
                      className="inline-flex min-h-11 items-center rounded-full border border-ink/30 bg-white px-4 text-sm font-bold hover:border-ink"
                    >
                      {node.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          <p>
            <Link
              href={routes.brands}
              className="inline-flex min-h-11 items-center font-bold underline underline-offset-4 hover:text-accent"
            >
              Voir toutes les marques
            </Link>
          </p>
        </div>
      ) : (
        <ListingView
          listing={listing}
          params={params}
          pathname={routes.search}
          chips={chips}
          renderFilters={(idPrefix) => (
            <FiltersForm
              idPrefix={idPrefix}
              pathname={routes.search}
              params={params}
              bounds={listing.facets.price}
              brands={listing.facets.brands}
              categories={tree === null ? [] : flattenCategories(tree.items)}
            />
          )}
        />
      )}
    </PageShell>
  );
}
