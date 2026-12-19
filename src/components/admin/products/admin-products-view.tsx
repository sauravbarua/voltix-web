'use client';

import { Archive, ArchiveRestore, ExternalLink, Package, Pencil, Plus, Search } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/account/confirm-dialog';
import { Pagination } from '@/components/catalog/pagination';
import { EmptyPanel } from '@/components/home/panels';
import {
  changeProductStatus,
  listAdminCategoryOptions,
  listAdminProducts,
} from '@/features/admin/products/api';
import {
  formatPrice,
  leafCategoryOptions,
  productCountLabel,
  STATUS_LABEL,
  STATUS_TONE,
  variantCountLabel,
  type CategoryChoice,
} from '@/features/admin/products/format';
import {
  ADMIN_NEW_PRODUCT_PATH,
  ADMIN_PRODUCTS_PATH,
  adminProductPath,
  storefrontProductPath,
} from '@/features/admin/products/paths';
import {
  cleanSearch,
  parseProductListParams,
  productListHref,
  productListSearch,
  withParams,
  type ProductListParams,
} from '@/features/admin/products/query';
import {
  PRODUCT_STATUSES,
  productStatusSchema,
  type AdminProductPage,
  type AdminProductSummary,
  type ProductStatus,
} from '@/features/admin/products/schemas';
import { totalPagesOf } from '@/features/catalog/listing-query';
import { ApiError } from '@/lib/api/errors';
import { cn } from '@/lib/utils';

const SEARCH_DELAY_MS = 300;
const SKELETON_ROWS = [0, 1, 2, 3, 4];

const FIELD =
  'h-11 rounded-lg border border-line bg-white px-3 text-sm placeholder:text-muted focus:border-ink';
const ICON_BUTTON =
  'inline-flex size-10 items-center justify-center rounded-lg text-muted hover:bg-soft hover:text-ink disabled:opacity-50';
const PRIMARY_LINK =
  'inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-dark';

type Outcome = { ok: true; page: AdminProductPage } | { ok: false; error: unknown };
interface Loaded {
  key: string;
  reload: number;
  outcome: Outcome;
}

function statusErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 409) {
    return 'Un produit actif a besoin d’au moins une variante active.';
  }
  if (error instanceof ApiError && error.status === 404) return 'Ce produit n’existe plus.';
  return 'Le statut n’a pas pu être modifié. Réessayez.';
}

function StatusBadge({ status }: { status: ProductStatus }) {
  const tone = STATUS_TONE[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
        tone.badge,
      )}
    >
      <span aria-hidden className={cn('size-1.5 rounded-full', tone.dot)} />
      {STATUS_LABEL[status]}
    </span>
  );
}

export function AdminProductsView() {
  const { replace } = useRouter();
  const searchParams = useSearchParams();
  const params = parseProductListParams(searchParams);
  const key = productListSearch(params);

  const [text, setText] = useState(params.q ?? '');
  const lastPushed = useRef<string | null>(params.q);
  const [categories, setCategories] = useState<readonly CategoryChoice[]>([]);
  const [result, setResult] = useState<Loaded | null>(null);
  const [reload, setReload] = useState(0);
  const [pending, setPending] = useState<AdminProductSummary | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [dialogError, setDialogError] = useState<string | null>(null);

  const navigate = useCallback(
    (patch: Partial<ProductListParams>) => {
      replace(productListHref(withParams(parseProductListParams(new URLSearchParams(key)), patch)));
    },
    [key, replace],
  );

  useEffect(() => {
    const controller = new AbortController();
    listAdminCategoryOptions(controller.signal)
      .then((items) => setCategories(leafCategoryOptions(items)))
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    listAdminProducts(parseProductListParams(new URLSearchParams(key)), controller.signal)
      .then((page) => {
        if (!controller.signal.aborted) setResult({ key, reload, outcome: { ok: true, page } });
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setResult({ key, reload, outcome: { ok: false, error } });
      });
    return () => controller.abort();
  }, [key, reload]);

  // The search is sent a moment after the last key press, not on every letter.
  useEffect(() => {
    const next = cleanSearch(text);
    if (next === lastPushed.current) return undefined;
    const timer = setTimeout(() => {
      lastPushed.current = next;
      navigate({ q: next });
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [text, navigate]);

  // A retry shows the skeleton again until the new answer arrives; a refresh after a change keeps the table.
  const loaded =
    result !== null && result.key === key && (result.outcome.ok || result.reload === reload)
      ? result
      : null;
  const hasFilters = params.q !== null || params.status !== null || params.categoryId !== null;

  const resetFilters = () => {
    setText('');
    lastPushed.current = null;
    replace(ADMIN_PRODUCTS_PATH);
  };

  /** Returns null when the change worked, otherwise a message to show. */
  const applyStatus = async (
    product: AdminProductSummary,
    status: ProductStatus,
  ): Promise<string | null> => {
    setBusyId(product.id);
    try {
      await changeProductStatus(product.id, status);
      setReload((value) => value + 1);
      return null;
    } catch (error) {
      return statusErrorMessage(error);
    } finally {
      setBusyId(null);
    }
  };

  const archive = async () => {
    if (pending === null) return;
    setDialogError(null);
    const message = await applyStatus(pending, 'ARCHIVED');
    if (message === null) {
      toast.success('Produit archivé');
      setPending(null);
    } else {
      setDialogError(message);
    }
  };

  const reactivate = async (product: AdminProductSummary) => {
    const message = await applyStatus(product, 'ACTIVE');
    if (message === null) toast.success('Produit réactivé');
    else toast.error(message);
  };

  const categoryKnown =
    params.categoryId === null || categories.some((c) => c.id === params.categoryId);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Produits</h1>
          <p className="mt-1 text-sm text-muted" aria-live="polite">
            {loaded?.outcome.ok ? productCountLabel(loaded.outcome.page.total) : ' '}
          </p>
        </div>
        <Link href={ADMIN_NEW_PRODUCT_PATH} className={PRIMARY_LINK}>
          <Plus aria-hidden className="size-4" />
          Nouveau produit
        </Link>
      </div>

      <form
        role="search"
        className="flex flex-col gap-3 lg:flex-row"
        onSubmit={(event) => event.preventDefault()}
      >
        <div className="relative flex-1">
          <label htmlFor="product-search" className="sr-only">
            Rechercher un produit
          </label>
          <Search
            aria-hidden
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted"
          />
          <input
            id="product-search"
            type="search"
            value={text}
            maxLength={100}
            autoComplete="off"
            placeholder="Rechercher un produit"
            onChange={(event) => setText(event.target.value)}
            className={cn(FIELD, 'w-full pl-10')}
          />
        </div>
        <div>
          <label htmlFor="product-category" className="sr-only">
            Catégorie
          </label>
          <select
            id="product-category"
            value={params.categoryId ?? ''}
            onChange={(event) =>
              navigate({ categoryId: event.target.value === '' ? null : event.target.value })
            }
            className={cn(FIELD, 'w-full lg:w-72')}
          >
            <option value="">Toutes les catégories</option>
            {categoryKnown ? null : (
              <option value={params.categoryId ?? ''}>Catégorie sélectionnée</option>
            )}
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="product-status" className="sr-only">
            Statut
          </label>
          <select
            id="product-status"
            value={params.status ?? ''}
            onChange={(event) => {
              const parsed = productStatusSchema.safeParse(event.target.value);
              navigate({ status: parsed.success ? parsed.data : null });
            }}
            className={cn(FIELD, 'w-full lg:w-48')}
          >
            <option value="">Tous les statuts</option>
            {PRODUCT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABEL[status]}
              </option>
            ))}
          </select>
        </div>
      </form>

      {loaded === null ? (
        <div
          aria-busy="true"
          aria-label="Chargement des produits"
          className="overflow-x-auto rounded-2xl border border-line bg-white"
        >
          <table className="w-full min-w-[900px] text-left text-sm">
            <tbody>
              {SKELETON_ROWS.map((row) => (
                <tr key={row} className="border-t border-line first:border-t-0">
                  <td className="px-4 py-4">
                    <div className="h-11 animate-pulse rounded-lg bg-soft" />
                  </td>
                  <td className="px-4 py-4">
                    <div className="h-4 w-32 animate-pulse rounded bg-soft" />
                  </td>
                  <td className="px-4 py-4">
                    <div className="h-4 w-24 animate-pulse rounded bg-soft" />
                  </td>
                  <td className="px-4 py-4">
                    <div className="h-6 w-20 animate-pulse rounded-full bg-soft" />
                  </td>
                  <td className="px-4 py-4" />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : !loaded.outcome.ok ? (
        <div
          role="alert"
          className="rounded-2xl border border-line bg-white px-6 py-12 text-center"
        >
          <h2 className="text-lg font-semibold">Impossible de charger les produits</h2>
          <p className="mt-2 text-sm text-muted">
            Une erreur est survenue. Vérifiez votre connexion puis réessayez.
          </p>
          {loaded.outcome.error instanceof ApiError && loaded.outcome.error.requestId ? (
            <p className="mt-1 text-xs text-muted">
              Réf. requête : {loaded.outcome.error.requestId}
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => setReload((value) => value + 1)}
            className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-ink px-4 text-sm font-semibold text-white"
          >
            Réessayer
          </button>
        </div>
      ) : loaded.outcome.page.items.length === 0 ? (
        <EmptyPanel
          icon={Package}
          title="Aucun produit trouvé"
          text={
            hasFilters
              ? 'Modifiez les filtres ou créez un nouveau produit.'
              : 'Créez votre premier produit pour remplir le catalogue.'
          }
        >
          {hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-11 items-center rounded-lg border border-line bg-white px-4 text-sm font-semibold hover:bg-soft"
            >
              Réinitialiser les filtres
            </button>
          ) : null}
        </EmptyPanel>
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-page text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Produit
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Catégorie
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Prix
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Statut
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {loaded.outcome.page.items.map((product) => (
                  <tr key={product.id} className="border-t border-line align-middle">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden
                          className="grid size-11 shrink-0 place-items-center rounded-lg bg-tone-1 text-muted"
                        >
                          <Package className="size-5" />
                        </span>
                        <div className="min-w-0">
                          <Link
                            href={adminProductPath(product.id)}
                            className="block truncate font-semibold hover:underline"
                          >
                            {product.name}
                          </Link>
                          <p className="truncate text-xs text-muted">
                            {product.brand.name} · {variantCountLabel(product.variantCount)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted">{product.category.name}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="text-xs text-muted">À partir de </span>
                      <span className="font-semibold">{formatPrice(product.minPriceCents)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={product.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <Link
                          href={adminProductPath(product.id)}
                          aria-label={`Modifier ${product.name}`}
                          title="Modifier"
                          className={ICON_BUTTON}
                        >
                          <Pencil aria-hidden className="size-4" />
                        </Link>
                        {product.status === 'ACTIVE' ? (
                          <Link
                            href={storefrontProductPath(product.slug)}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`Voir sur la boutique : ${product.name}`}
                            title="Voir sur la boutique"
                            className={ICON_BUTTON}
                          >
                            <ExternalLink aria-hidden className="size-4" />
                          </Link>
                        ) : null}
                        {product.status === 'ARCHIVED' ? (
                          <button
                            type="button"
                            disabled={busyId === product.id}
                            onClick={() => void reactivate(product)}
                            aria-label={`Réactiver ${product.name}`}
                            title="Réactiver"
                            className={ICON_BUTTON}
                          >
                            <ArchiveRestore aria-hidden className="size-4" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={busyId === product.id}
                            onClick={() => {
                              setDialogError(null);
                              setPending(product);
                            }}
                            aria-label={`Archiver ${product.name}`}
                            title="Archiver"
                            className={ICON_BUTTON}
                          >
                            <Archive aria-hidden className="size-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={loaded.outcome.page.page}
            totalPages={totalPagesOf(loaded.outcome.page.total, loaded.outcome.page.pageSize)}
            hrefFor={(page) => productListHref({ ...params, page })}
          />
        </>
      )}

      <ConfirmDialog
        open={pending !== null}
        busy={pending !== null && busyId === pending.id}
        error={dialogError}
        title="Archiver ce produit ?"
        text={`« ${pending?.name ?? ''} » ne sera plus visible sur la boutique. Vous pourrez le réactiver à tout moment.`}
        confirmLabel="Archiver"
        onKeep={() => setPending(null)}
        onConfirm={() => void archive()}
      />
    </div>
  );
}
