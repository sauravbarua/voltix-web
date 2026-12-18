'use client';

import { Pencil, RefreshCw, Star, Trash2, TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { TextArea, TextInput } from '@/components/ui/text-input';
import { deleteReview, fetchMyReviews, updateReview } from '@/features/account/api';
import type { MyReview } from '@/features/account/schemas';
import {
  detailPaths,
  validateReview,
  type ReviewErrors,
  type ReviewValues,
} from '@/features/account/validation';
import { productHref } from '@/features/cart/totals';
import { errorInfo } from '@/features/checkout/errors';
import { formatDay } from '@/features/orders/display';
import { routes } from '@/lib/routes';

import { AccountBreadcrumb } from './account-breadcrumb';
import { ConfirmDialog } from './confirm-dialog';
import { StarPicker, StarRating } from './star-rating';

type LoadStatus = 'loading' | 'error' | 'ready';

const LOGIN_HREF = `${routes.login}?next=${encodeURIComponent(routes.reviews)}`;

function ReviewEditForm({
  review,
  onSaved,
  onCancel,
}: {
  review: MyReview;
  onSaved: (next: MyReview) => void;
  onCancel: () => void;
}) {
  const { replace } = useRouter();
  const [values, setValues] = useState<ReviewValues>({
    rating: review.rating,
    title: review.title,
    body: review.body,
  });
  const [errors, setErrors] = useState<ReviewErrors>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const change = <K extends keyof ReviewValues>(field: K, value: ReviewValues[K]) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    const found = validateReview(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setBanner(null);
      return;
    }
    setBanner(null);
    setSubmitting(true);
    try {
      const saved = await updateReview(review.id, {
        rating: values.rating,
        title: values.title.trim(),
        body: values.body.trim(),
      });
      onSaved({ ...review, ...saved });
    } catch (error) {
      const info = errorInfo(error);
      if (info?.status === 401) {
        replace(LOGIN_HREF);
        return;
      }
      if (info?.code === 'VALIDATION_ERROR') {
        const paths = detailPaths(info.details);
        const serverErrors: ReviewErrors = {};
        if (paths.includes('rating')) serverErrors.rating = 'Choisissez une note de 1 à 5.';
        if (paths.includes('title')) serverErrors.title = 'Le titre est invalide.';
        if (paths.includes('body')) serverErrors.body = 'Votre avis est invalide.';
        setErrors(serverErrors);
        setBanner('Certaines informations sont invalides.');
      } else {
        setBanner('L’enregistrement a échoué. Réessayez dans un instant.');
      }
      setSubmitting(false);
    }
  }

  return (
    <form noValidate onSubmit={(event) => void handleSubmit(event)} className="flex flex-col gap-4">
      {banner ? (
        <p
          role="alert"
          className="rounded-xl bg-bad-bg px-4 py-3 text-sm font-semibold text-bad-ink"
        >
          {banner}
        </p>
      ) : null}
      <StarPicker
        name={`rating-${review.id}`}
        value={values.rating}
        onChange={(value) => change('rating', value)}
        error={errors.rating}
      />
      <TextInput
        id={`review-title-${review.id}`}
        label="Titre"
        required
        counter
        maxLength={100}
        value={values.title}
        onChange={(value) => change('title', value)}
        error={errors.title}
      />
      <TextArea
        id={`review-body-${review.id}`}
        label="Votre avis"
        required
        counter
        maxLength={2000}
        rows={4}
        value={values.body}
        onChange={(value) => change('body', value)}
        error={errors.body}
      />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="dark" size="sm" loading={submitting}>
          Enregistrer
        </Button>
        <Button variant="ghost" size="sm" onClick={onCancel} disabled={submitting}>
          Annuler
        </Button>
      </div>
    </form>
  );
}

export function ReviewsList() {
  const { replace } = useRouter();
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [attempt, setAttempt] = useState(0);
  const [items, setItems] = useState<MyReview[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<MyReview | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchMyReviews(1, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setItems(result.items);
        setTotal(result.total);
        setPage(1);
        setStatus('ready');
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (errorInfo(error)?.status === 401) replace(LOGIN_HREF);
        else setStatus('error');
      });
    return () => controller.abort();
  }, [attempt, replace]);

  function retry() {
    setStatus('loading');
    setAttempt((value) => value + 1);
  }

  async function loadMore() {
    setLoadingMore(true);
    try {
      const result = await fetchMyReviews(page + 1);
      setItems((current) => [
        ...current,
        ...result.items.filter((item) => !current.some((c) => c.id === item.id)),
      ]);
      setTotal(result.total);
      setPage(result.page);
    } catch {
      toast.error('Impossible de charger plus d’avis. Réessayez dans un instant.');
    } finally {
      setLoadingMore(false);
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteReview(toDelete.id);
      setItems((current) => current.filter((item) => item.id !== toDelete.id));
      setTotal((current) => Math.max(0, current - 1));
      setToDelete(null);
      toast.success('Avis supprimé.');
    } catch (error) {
      setDeleteError(
        errorInfo(error)?.status === 404
          ? 'Cet avis n’existe plus.'
          : 'La suppression a échoué. Réessayez dans un instant.',
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <AccountBreadcrumb current="Avis" />
      <h1 className="mb-5 text-3xl font-bold lg:text-4xl">Mes avis</h1>

      {status === 'loading' ? (
        <div role="status" aria-label="Chargement des avis" className="flex flex-col gap-3">
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} className="h-32 w-full rounded-2xl" />
          ))}
        </div>
      ) : null}

      {status === 'error' ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 rounded-3xl border border-line bg-white px-6 py-12 text-center"
        >
          <div className="flex size-20 items-center justify-center rounded-2xl bg-bad-bg text-bad-ink">
            <TriangleAlert className="size-9" aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-bold">Impossible de charger vos avis</h2>
          <p className="max-w-md text-muted">Réessayez dans un instant.</p>
          <Button variant="dark" onClick={retry}>
            <RefreshCw className="size-5" aria-hidden="true" />
            Réessayer
          </Button>
        </div>
      ) : null}

      {status === 'ready' && items.length === 0 ? (
        <div
          role="status"
          className="flex flex-col items-center gap-4 rounded-3xl border border-line bg-white px-6 py-12 text-center"
        >
          <div className="flex size-20 items-center justify-center rounded-2xl bg-tone-2">
            <Star className="size-9" aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-bold">Vous n’avez pas encore donné d’avis</h2>
          <p className="max-w-md text-muted">
            Après la livraison d’une commande, partagez votre expérience depuis le détail de la
            commande.
          </p>
          <Button asChild variant="primary">
            <Link href={routes.orders}>Voir mes commandes</Link>
          </Button>
        </div>
      ) : null}

      {status === 'ready' && items.length > 0 ? (
        <>
          <div className="flex flex-col gap-3">
            {items.map((review) => (
              <article key={review.id} className="rounded-2xl border border-line bg-white p-5">
                <p className="font-bold">
                  <Link href={productHref(review.product.slug)} className="hover:text-accent">
                    {review.product.name}
                  </Link>
                </p>
                {editingId === review.id ? (
                  <div className="mt-3">
                    <ReviewEditForm
                      review={review}
                      onCancel={() => setEditingId(null)}
                      onSaved={(next) => {
                        setItems((current) =>
                          current.map((item) => (item.id === next.id ? next : item)),
                        );
                        setEditingId(null);
                        toast.success('Avis enregistré.');
                      }}
                    />
                  </div>
                ) : (
                  <>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-sm">
                      <StarRating value={review.rating} />
                      <span className="font-bold">{review.rating}</span>
                      <span className="text-muted">{formatDay(review.createdAt)}</span>
                    </div>
                    <p className="mt-2 font-bold">{review.title}</p>
                    <p className="mt-1 whitespace-pre-line text-muted">{review.body}</p>
                    {review.status === 'HIDDEN' ? (
                      <p className="mt-3">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-warn-bg px-2.5 py-1 text-[13px] font-bold text-warn-ink">
                          <span className="size-2 rounded-full bg-warn-dot" aria-hidden="true" />
                          Masqué par la modération
                        </span>
                      </p>
                    ) : null}
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={review.status === 'HIDDEN'}
                        aria-label={`Modifier l’avis sur ${review.product.name}`}
                        onClick={() => setEditingId(review.id)}
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                        Modifier
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Supprimer l’avis sur ${review.product.name}`}
                        onClick={() => {
                          setDeleteError(null);
                          setToDelete(review);
                        }}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                        Supprimer
                      </Button>
                    </div>
                  </>
                )}
              </article>
            ))}
          </div>
          {items.length < total ? (
            <div className="mt-6 flex justify-center">
              <Button variant="outline" loading={loadingMore} onClick={() => void loadMore()}>
                Afficher plus d’avis
              </Button>
            </div>
          ) : null}
        </>
      ) : null}

      <ConfirmDialog
        open={toDelete !== null}
        busy={deleting}
        error={deleteError}
        title="Supprimer cet avis ?"
        text="Votre avis ne sera plus visible sur la fiche produit. Cette action est définitive."
        confirmLabel="Supprimer"
        onKeep={() => setToDelete(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
