import { LayoutGrid } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { Breadcrumb } from '@/components/catalog/breadcrumb';
import { FiltersForm } from '@/components/catalog/filters-form';
import { ListingView } from '@/components/catalog/listing-view';
import { PageShell } from '@/components/catalog/page-shell';
import { ErrorPanel } from '@/components/home/panels';
import { findCategory, getListing } from '@/features/catalog/api';
import {
  apiQuery,
  listingHref,
  parseListingParams,
  totalPagesOf,
  type ListingParams,
  type RawSearchParams,
} from '@/features/catalog/listing-query';
import type { Listing } from '@/features/catalog/listing-schemas';
import { categoryPath } from '@/features/catalog/paths';
import { ApiError } from '@/lib/api/errors';

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RawSearchParams>;
}

export async function generateMetadata({ params }: Pick<PageProps, 'params'>): Promise<Metadata> {
  const { slug } = await params;
  const category = await findCategory(slug).catch(() => null);
  if (!category) return { title: 'Catégorie introuvable' };
  return {
    title: category.name,
    description: category.description ?? `Découvrez les produits de la catégorie ${category.name}.`,
  };
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  // The category comes from the route, never from the query string.
  const query: ListingParams = { ...parseListingParams(await searchParams), category: null };
  const pathname = categoryPath(slug);

  let listing: Listing;
  try {
    listing = await getListing(apiQuery(query, { category: slug }));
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

  const category = listing.category;
  if (!category) notFound();

  const lastPage = totalPagesOf(listing.total, listing.pageSize);
  if (query.page > lastPage) redirect(listingHref(pathname, query, { page: lastPage }));

  const crumbs = [
    { label: 'Accueil', href: '/' },
    ...category.breadcrumb.map((item) => ({ label: item.name, href: categoryPath(item.slug) })),
  ];

  return (
    <PageShell>
      <Breadcrumb items={crumbs} />
      <div className="mt-4 flex flex-wrap items-center gap-6 rounded-3xl bg-tone-1 p-6 sm:p-8">
        <span className="flex size-20 shrink-0 items-center justify-center rounded-2xl bg-white">
          <LayoutGrid className="size-10" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-4xl font-bold">{category.name}</h1>
          {category.description && (
            <p className="mt-1 max-w-2xl text-muted">{category.description}</p>
          )}
        </div>
      </div>
      {category.children.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Sous-catégories">
          {category.children.map((child) => (
            <li key={child.id}>
              <Link
                href={categoryPath(child.slug)}
                className="inline-flex min-h-11 items-center rounded-full border border-ink/30 bg-white px-4 text-sm font-bold hover:border-ink"
              >
                {child.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <ListingView
        listing={listing}
        params={query}
        pathname={pathname}
        chips={listing.appliedFilters}
        renderFilters={(idPrefix) => (
          <FiltersForm
            idPrefix={idPrefix}
            pathname={pathname}
            params={query}
            bounds={listing.facets.price}
            brands={listing.facets.brands}
            subcategories={category.children.map((child) => ({
              name: child.name,
              href: categoryPath(child.slug),
            }))}
          />
        )}
      />
    </PageShell>
  );
}
