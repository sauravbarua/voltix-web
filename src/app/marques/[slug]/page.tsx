import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { Breadcrumb } from '@/components/catalog/breadcrumb';
import { BrandMark } from '@/components/catalog/brand-mark';
import { ClampedText } from '@/components/catalog/clamped-text';
import { FiltersForm } from '@/components/catalog/filters-form';
import { ListingView } from '@/components/catalog/listing-view';
import { PageShell } from '@/components/catalog/page-shell';
import { ErrorPanel } from '@/components/home/panels';
import { findBrand, getBrand, getCategoryTree, getListing } from '@/features/catalog/api';
import {
  apiQuery,
  flattenCategories,
  listingHref,
  parseListingParams,
  totalPagesOf,
  type ListingParams,
  type RawSearchParams,
} from '@/features/catalog/listing-query';
import type { AppliedFilter, CategoryTreeNode, Listing } from '@/features/catalog/listing-schemas';
import { BRANDS_PATH, brandPath } from '@/features/catalog/paths';
import type { BrandSummary } from '@/features/catalog/schemas';
import { ApiError } from '@/lib/api/errors';

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RawSearchParams>;
}

export async function generateMetadata({ params }: Pick<PageProps, 'params'>): Promise<Metadata> {
  const { slug } = await params;
  const brand = await findBrand(slug).catch(() => null);
  if (!brand) return { title: 'Marque introuvable' };
  return {
    title: brand.name,
    description: brand.description ?? `Découvrez les produits de la marque ${brand.name}.`,
  };
}

/** The category filter is a nice-to-have: without the tree the page still works. */
function withoutTree(error: unknown): CategoryTreeNode[] {
  if (error instanceof ApiError) return [];
  throw error;
}

export default async function BrandPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  // The brand comes from the route, never from the query string.
  const query: ListingParams = { ...parseListingParams(await searchParams), brand: null };
  const pathname = brandPath(slug);

  let brand: BrandSummary;
  let listing: Listing;
  let tree: CategoryTreeNode[];
  try {
    [brand, listing, tree] = await Promise.all([
      getBrand(slug),
      getListing(apiQuery(query, { brand: slug })),
      getCategoryTree().then((result) => result.items, withoutTree),
    ]);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    if (error instanceof ApiError) {
      return (
        <PageShell>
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
  if (query.page > lastPage) redirect(listingHref(pathname, query, { page: lastPage }));

  const categories = flattenCategories(tree);
  const chips: AppliedFilter[] = [
    ...(query.category
      ? [
          {
            key: 'category',
            label:
              categories.find((option) => option.slug === query.category)?.name ?? query.category,
            value: query.category,
          },
        ]
      : []),
    ...listing.appliedFilters.filter(
      (filter) => !(filter.key === 'brand' && filter.value === slug),
    ),
  ];

  return (
    <PageShell>
      <Breadcrumb
        items={[
          { label: 'Accueil', href: '/' },
          { label: 'Marques', href: BRANDS_PATH },
          { label: brand.name },
        ]}
      />
      <div className="mt-4 flex flex-wrap items-center gap-6 rounded-3xl bg-tone-2 p-6 sm:p-8">
        <span className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white">
          <BrandMark name={brand.name} logo={brand.logo} width={192} />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-4xl font-bold">{brand.name}</h1>
          {brand.description && <ClampedText text={brand.description} />}
        </div>
      </div>
      <ListingView
        listing={listing}
        params={query}
        pathname={pathname}
        chips={chips}
        renderFilters={(idPrefix) => (
          <FiltersForm
            idPrefix={idPrefix}
            pathname={pathname}
            params={query}
            bounds={listing.facets.price}
            categories={categories}
          />
        )}
      />
    </PageShell>
  );
}
