import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumb } from '@/components/catalog/breadcrumb';
import { PageShell } from '@/components/catalog/page-shell';
import { ErrorPanel } from '@/components/home/panels';
import { ProductDescription } from '@/components/product/product-description';
import { ProductHero } from '@/components/product/product-hero';
import { ProductSpecs } from '@/components/product/product-specs';
import { RelatedProducts } from '@/components/product/related-products';
import { ReviewsSection } from '@/components/product/reviews-section';
import { findProduct, getProduct, getRelated, getReviews } from '@/features/catalog/api';
import type { RawSearchParams } from '@/features/catalog/listing-query';
import { categoryPath } from '@/features/catalog/paths';
import type { ProductDetail } from '@/features/catalog/product-schemas';
import { apiReviewsQuery, parseReviewsParams } from '@/features/catalog/reviews-query';
import { defaultVariant } from '@/features/catalog/variant-selection';
import { ApiError } from '@/lib/api/errors';
import { imageUrl } from '@/lib/cloudinary';

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RawSearchParams>;
}

export async function generateMetadata({ params }: Pick<PageProps, 'params'>): Promise<Metadata> {
  const { slug } = await params;
  const product = await findProduct(slug).catch(() => null);
  if (!product) return { title: 'Produit introuvable' };
  return { title: product.name, description: product.seo.description };
}

/** Reviews and related products are extras: when their request fails the page still shows. */
async function orFallback<T>(request: Promise<T>, fallback: T): Promise<T> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof ApiError) return fallback;
    throw error;
  }
}

export default async function ProductPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const reviewsParams = parseReviewsParams(await searchParams);

  let detail: ProductDetail;
  try {
    detail = await getProduct(slug);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    if (error instanceof ApiError) {
      return (
        <PageShell>
          <ErrorPanel
            title="Impossible de charger ce produit"
            text="Le service ne répond pas. Réessayez dans un instant."
          />
        </PageShell>
      );
    }
    throw error;
  }
  if (defaultVariant(detail) === null) notFound();

  const [reviews, related] = await Promise.all([
    orFallback(getReviews(slug, apiReviewsQuery(reviewsParams)), null),
    orFallback(
      getRelated(slug).then((result) => result.items),
      [],
    ),
  ]);

  // Built here: the Cloudinary settings exist only on the server.
  const imageUrls = Object.fromEntries(
    detail.images.map((image) => [
      image.publicId,
      {
        main: imageUrl(image.publicId, 960) ?? null,
        thumb: imageUrl(image.publicId, 200) ?? null,
      },
    ]),
  );

  const crumbs = [
    { label: 'Accueil', href: '/' },
    ...detail.breadcrumb.map((item) => ({ label: item.name, href: categoryPath(item.slug) })),
    { label: detail.name },
  ];

  return (
    <PageShell>
      <div className="pb-24 lg:pb-0">
        <Breadcrumb items={crumbs} />
        <div className="mt-6">
          <ProductHero detail={detail} imageUrls={imageUrls} />
        </div>
        <div className="mt-14 flex flex-col gap-14">
          <ProductDescription text={detail.description} />
          <ProductSpecs groups={detail.specGroups} />
          <ReviewsSection
            slug={detail.slug}
            rating={detail.rating}
            reviews={reviews}
            params={reviewsParams}
          />
        </div>
        <RelatedProducts products={related} />
      </div>
    </PageShell>
  );
}
