'use client';

import { EyeOff, Eye, MessageSquare, RefreshCw, Star, TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useId, useState } from 'react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/account/confirm-dialog';
import { INPUT_CLASS } from '@/components/admin/products/field';
import { Pagination } from '@/components/catalog/pagination';
import { EmptyPanel } from '@/components/home/panels';
import { adminProductPath } from '@/features/admin/products/paths';
import { listAdminReviews, setReviewHidden } from '@/features/admin/reviews/api';
import { reviewFailure } from '@/features/admin/reviews/errors';
import { formatDate, VISIBILITY_LABEL } from '@/features/admin/reviews/format';
import {
  parseReviewParams,
  REVIEWS_PAGE_SIZE,
  reviewsHref,
  statusFilter,
  type Visibility,
} from '@/features/admin/reviews/query';
import type { AdminReview, AdminReviewPage } from '@/features/admin/reviews/schemas';
import { totalPagesOf } from '@/features/catalog/listing-query';
import { ADMIN_REVIEWS_PATH } from '@/features/admin/reviews/query';
import { routes } from '@/lib/routes';

type Loaded =
  { key: string; status: 'ready'; data: AdminReviewPage } | { key: string; status: 'error' };

interface Target {
  review: AdminReview;
  hide: boolean;
}

const TH = 'px-4 py-3 text-left text-sm font-semibold';
const VISIBILITIES: Visibility[] = ['ALL', 'PUBLISHED', 'HIDDEN'];

export function AdminReviewsView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectId = useId();
  const { visibility, page } = parseReviewParams(searchParams);
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [target, setTarget] = useState<Target | null>(null);
  const [busy, setBusy] = useState(false);
  const [dialogError, setDialogError] = useState<string | null>(null);

  const key = `${visibility}|${page}|${attempt}`;
  const view = loaded && loaded.key === key ? loaded : null;

  useEffect(() => {
    const controller = new AbortController();
    listAdminReviews({ page, status: statusFilter(visibility), signal: controller.signal })
      .then((data) => setLoaded({ key, status: 'ready', data }))
      .catch(() => {
        if (!controller.signal.aborted) setLoaded({ key, status: 'error' });
      });
    return () => controller.abort();
  }, [page, visibility, key]);

  const totalPages =
    view?.status === 'ready' ? totalPagesOf(view.data.total, REVIEWS_PAGE_SIZE) : 1;

  async function confirm() {
    if (!target) return;
    setBusy(true);
    setDialogError(null);
    try {
      await setReviewHidden(target.review.id, target.hide);
      toast.success(target.hide ? 'Avis masqué.' : 'Avis affiché.');
      setTarget(null);
      setAttempt((value) => value + 1);
    } catch (error) {
      const failure = reviewFailure(error);
      if (failure.kind === 'login') {
        router.replace(`${routes.login}?next=${encodeURIComponent(ADMIN_REVIEWS_PATH)}`);
      } else {
        setDialogError(failure.message);
      }
    }
    setBusy(false);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Avis</h1>

      <section className="rounded-lg border border-line bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
          <p className="text-sm text-muted">Avis clients à modérer.</p>
          <div className="flex items-center gap-2">
            <label htmlFor={selectId} className="text-sm font-medium">
              Visibilité
            </label>
            <select
              id={selectId}
              value={visibility}
              onChange={(event) =>
                router.replace(
                  reviewsHref({ visibility: event.target.value as Visibility, page: 1 }),
                )
              }
              className={`${INPUT_CLASS} w-40`}
            >
              {VISIBILITIES.map((value) => (
                <option key={value} value={value}>
                  {VISIBILITY_LABEL[value]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {view === null ? (
          <div aria-busy="true" className="space-y-2 p-4">
            {[0, 1, 2, 3, 4].map((index) => (
              <div key={index} className="h-14 animate-pulse rounded-md bg-soft" />
            ))}
          </div>
        ) : view.status === 'error' ? (
          <div className="p-4">
            <EmptyPanel
              icon={TriangleAlert}
              title="Impossible de charger les avis"
              text="Réessayez dans un instant."
            >
              <button
                type="button"
                onClick={() => setAttempt((value) => value + 1)}
                className="inline-flex h-10 items-center gap-2 rounded-md border border-line px-4 text-sm font-semibold hover:bg-soft"
              >
                <RefreshCw aria-hidden="true" className="size-4" />
                Réessayer
              </button>
            </EmptyPanel>
          </div>
        ) : view.data.items.length === 0 ? (
          <div className="p-4">
            <EmptyPanel
              icon={MessageSquare}
              title="Aucun avis à afficher"
              text="Modifiez la visibilité ou attendez de nouveaux avis."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px]">
              <thead className="bg-soft">
                <tr>
                  <th scope="col" className={TH}>
                    Produit
                  </th>
                  <th scope="col" className={TH}>
                    Auteur
                  </th>
                  <th scope="col" className={TH}>
                    Note
                  </th>
                  <th scope="col" className={TH}>
                    Avis
                  </th>
                  <th scope="col" className={TH}>
                    Date
                  </th>
                  <th scope="col" className={TH}>
                    Visibilité
                  </th>
                  <th scope="col" className={TH}>
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {view.data.items.map((review) => {
                  const hidden = review.status === 'HIDDEN';
                  return (
                    <tr key={review.id} className="border-t border-line align-top text-sm">
                      <th scope="row" className="max-w-56 px-4 py-3 text-left font-semibold">
                        <Link
                          href={adminProductPath(review.product.id)}
                          className="line-clamp-2 hover:underline"
                        >
                          {review.product.name}
                        </Link>
                      </th>
                      <td className="px-4 py-3 whitespace-nowrap">{review.authorName}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Star aria-hidden="true" className="size-4 fill-current text-warn-dot" />
                          {review.rating}
                          <span className="sr-only"> sur 5</span>
                        </span>
                      </td>
                      <td className="max-w-md px-4 py-3">
                        <p className="font-semibold">{review.title}</p>
                        <p className="line-clamp-3 text-muted">{review.body}</p>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {formatDate(review.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            hidden ? 'bg-soft text-neutral-ink' : 'bg-ok-bg text-ok-ink'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`size-1.5 rounded-full ${hidden ? 'bg-neutral-dot' : 'bg-ok-dot'}`}
                          />
                          {hidden ? 'Masqué' : 'Visible'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          aria-label={`${hidden ? 'Afficher' : 'Masquer'} l’avis de ${review.authorName}`}
                          onClick={() => {
                            setDialogError(null);
                            setTarget({ review, hide: !hidden });
                          }}
                          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line px-3 text-sm font-semibold hover:bg-soft"
                        >
                          {hidden ? (
                            <Eye aria-hidden="true" className="size-4" />
                          ) : (
                            <EyeOff aria-hidden="true" className="size-4" />
                          )}
                          {hidden ? 'Afficher' : 'Masquer'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Pagination
        page={page}
        totalPages={totalPages}
        hrefFor={(target) => reviewsHref({ visibility, page: target })}
      />

      <ConfirmDialog
        open={target !== null}
        busy={busy}
        error={dialogError}
        title={target?.hide ? 'Masquer cet avis ?' : 'Afficher cet avis ?'}
        text={
          target?.hide
            ? 'L’avis ne sera plus visible sur la fiche produit. Vous pourrez l’afficher à nouveau.'
            : 'L’avis sera de nouveau visible sur la fiche produit.'
        }
        confirmLabel={target?.hide ? 'Masquer l’avis' : 'Afficher l’avis'}
        onKeep={() => setTarget(null)}
        onConfirm={() => void confirm()}
      />
    </div>
  );
}
