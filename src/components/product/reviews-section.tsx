import { MessageSquare, Star } from 'lucide-react';
import { Pagination } from '@/components/catalog/pagination';
import { Rating } from '@/components/catalog/rating';
import { EmptyPanel, ErrorPanel } from '@/components/home/panels';
import { ReviewFilters } from '@/components/product/review-filters';
import { totalPagesOf } from '@/features/catalog/listing-query';
import type { ProductDetail, ReviewPage } from '@/features/catalog/product-schemas';
import { RATING_FILTERS, reviewsHref, type ReviewsParams } from '@/features/catalog/reviews-query';
import { formatRating } from '@/lib/format';
import { cn } from '@/lib/utils';

interface ReviewsSectionProps {
  slug: string;
  rating: ProductDetail['rating'];
  /** `null` when the reviews could not be loaded. */
  reviews: ReviewPage | null;
  params: ReviewsParams;
}

export function formatReviewDate(iso: string): string {
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(iso),
  );
}

function Stars({ value }: { value: number }) {
  return (
    <span role="img" aria-label={`Note : ${value} sur 5`} className="inline-flex">
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          className={cn('size-4 fill-current', index < value ? 'text-amber-600' : 'text-ink/20')}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

function RatingSummary({ rating }: { rating: ProductDetail['rating'] }) {
  const total = Object.values(rating.distribution).reduce((sum, count) => sum + count, 0);

  return (
    <div className="h-fit rounded-2xl border border-line bg-white p-5">
      <p className="font-display text-5xl font-extrabold">
        {rating.average === null ? '–' : formatRating(rating.average)}
        <span className="text-xl font-medium text-muted"> / 5</span>
      </p>
      <div className="mt-1">
        <Rating average={rating.average} count={rating.count} />
      </div>
      <ul className="mt-4 flex flex-col gap-2" aria-label="Répartition des notes">
        {RATING_FILTERS.map((stars) => {
          const count = rating.distribution[String(stars) as keyof typeof rating.distribution];
          const percent = total > 0 ? Math.round((count / total) * 100) : 0;
          return (
            <li key={stars} className="flex items-center gap-3 text-sm">
              <span className="w-12 shrink-0">
                {stars} étoile{stars > 1 ? 's' : ''}
              </span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-soft" aria-hidden="true">
                <span
                  className="block h-full rounded-full bg-amber-600"
                  style={{ width: `${percent}%` }}
                />
              </span>
              <span className="w-8 shrink-0 text-right text-muted">{count}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function ReviewsSection({ slug, rating, reviews, params }: ReviewsSectionProps) {
  return (
    <section id="avis" className="scroll-mt-40" aria-labelledby="h-avis">
      <h2 id="h-avis" className="mb-5 text-3xl font-bold">
        Avis clients
      </h2>
      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        <RatingSummary rating={rating} />
        <div>
          <ReviewFilters slug={slug} params={params} />
          {reviews === null ? (
            <ErrorPanel title="Impossible de charger les avis" text="Réessayez dans un instant." />
          ) : reviews.items.length === 0 ? (
            <EmptyPanel
              icon={MessageSquare}
              title="Aucun avis pour le moment"
              text="Les avis des clients apparaîtront ici."
            />
          ) : (
            <>
              <ul className="divide-y divide-line">
                {reviews.items.map((review) => (
                  <li key={review.id} className="py-5">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <Stars value={review.rating} />
                      <p className="font-bold">{review.title}</p>
                    </div>
                    <p className="mt-1 text-sm text-muted">
                      {review.authorName} · {formatReviewDate(review.createdAt)}
                    </p>
                    <p className="mt-2 max-w-prose whitespace-pre-line">{review.body}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                <Pagination
                  page={reviews.page}
                  totalPages={totalPagesOf(reviews.total, reviews.pageSize)}
                  hrefFor={(page) => reviewsHref(slug, params, { page })}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
