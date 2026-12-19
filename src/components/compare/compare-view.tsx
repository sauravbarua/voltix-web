'use client';

import { GitCompare, Info, RefreshCw, TriangleAlert, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import { Price } from '@/components/catalog/price';
import { EmptyPanel } from '@/components/home/panels';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { productPath } from '@/features/catalog/paths';
import { fetchCompare } from '@/features/compare/api';
import type { Compare, CompareRow } from '@/features/compare/schemas';
import { MAX_COMPARE } from '@/features/compare/selection';
import { removeCompare, useCompareSelection, useHydrated } from '@/features/compare/store';
import { errorInfo } from '@/features/checkout/errors';
import { buildImageUrl } from '@/lib/cloudinary';
import { routes } from '@/lib/routes';

type Outcome =
  | { key: string; kind: 'ready'; data: Compare }
  | { key: string; kind: 'mixed' }
  | { key: string; kind: 'error' };

function groupRows(rows: readonly CompareRow[]): { label: string; rows: CompareRow[] }[] {
  const groups = new Map<string, CompareRow[]>();
  for (const row of rows) {
    const group = groups.get(row.groupLabel);
    if (group) group.push(row);
    else groups.set(row.groupLabel, [row]);
  }
  return [...groups].map(([label, list]) => ({ label, rows: list }));
}

function Browse() {
  return (
    <Button asChild variant="primary">
      <Link href={routes.search}>Parcourir les produits</Link>
    </Button>
  );
}

export function CompareView({ cloudName }: { cloudName: string | undefined }) {
  const hydrated = useHydrated();
  const selection = useCompareSelection();
  const [attempt, setAttempt] = useState(0);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [hideCommon, setHideCommon] = useState(false);

  const slugs = selection.map((item) => item.slug);
  const key = `${slugs.join(',')}#${attempt}`;

  useEffect(() => {
    if (!hydrated || slugs.length < 2) return;
    const controller = new AbortController();
    fetchCompare(slugs, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setOutcome({ key, kind: 'ready', data });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        // The API refuses products of different categories with a 400.
        setOutcome({ key, kind: errorInfo(error)?.status === 400 ? 'mixed' : 'error' });
      });
    return () => controller.abort();
    // `key` stands for `slugs` and `attempt`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, key]);

  const current = outcome !== null && outcome.key === key ? outcome : null;

  let body;
  if (!hydrated || (slugs.length >= 2 && current === null)) {
    body = (
      <div
        role="status"
        aria-label="Chargement de la comparaison"
        className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4"
      >
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-full" />
      </div>
    );
  } else if (slugs.length === 0) {
    body = (
      <EmptyPanel
        icon={GitCompare}
        title="Aucun produit à comparer"
        text="Cochez « Comparer » sur des fiches ou des cartes produit pour les voir côte à côte."
      >
        <Browse />
      </EmptyPanel>
    );
  } else if (slugs.length === 1) {
    body = (
      <EmptyPanel
        icon={GitCompare}
        title="Ajoutez un deuxième produit"
        text={`Il faut au moins deux produits pour comparer. « ${selection[0]?.name ?? ''} » est déjà sélectionné.`}
      >
        <Browse />
      </EmptyPanel>
    );
  } else if (current?.kind === 'error') {
    body = (
      <div
        role="alert"
        className="flex flex-col items-center gap-4 rounded-3xl border border-line bg-white px-6 py-12 text-center"
      >
        <div className="flex size-20 items-center justify-center rounded-2xl bg-bad-bg text-bad-ink">
          <TriangleAlert className="size-9" aria-hidden="true" />
        </div>
        <h2 className="text-2xl font-bold">Impossible de charger la comparaison</h2>
        <p className="max-w-md text-muted">Réessayez dans un instant.</p>
        <Button variant="dark" onClick={() => setAttempt((value) => value + 1)}>
          <RefreshCw className="size-5" aria-hidden="true" />
          Réessayer
        </Button>
      </div>
    );
  } else if (current?.kind === 'mixed') {
    body = (
      <div className="flex flex-col gap-4">
        <p
          role="alert"
          className="flex items-start gap-3 rounded-2xl bg-info-bg p-4 text-sm font-bold text-info-ink"
        >
          <Info className="size-5 shrink-0" aria-hidden="true" />
          Comparez des produits de la même catégorie.
        </p>
        <ul className="flex flex-col gap-2">
          {selection.map((item) => (
            <li
              key={item.slug}
              className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-2"
            >
              <Link href={productPath(item.slug)} className="font-bold hover:text-accent">
                {item.name}
              </Link>
              <button
                type="button"
                aria-label={`Retirer ${item.name} de la comparaison`}
                onClick={() => removeCompare(item.slug)}
                className="flex size-11 items-center justify-center rounded-full hover:bg-soft"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  } else if (current?.kind === 'ready') {
    const { products, rows } = current.data;
    const visible = hideCommon ? rows.filter((row) => !row.allEqual) : rows;
    const columns = products.length + 1;
    body = (
      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[720px] table-fixed text-left">
          <caption className="sr-only">Comparatif des caractéristiques</caption>
          <thead>
            <tr>
              <th scope="col" className="w-40 p-4 align-bottom sm:w-48">
                <span className="sr-only">Caractéristique</span>
              </th>
              {products.map((product) => (
                <th
                  key={product.id}
                  scope="col"
                  className="border-l border-line p-4 align-top font-normal"
                >
                  <div className="relative">
                    <button
                      type="button"
                      aria-label={`Retirer ${product.brand.name} ${product.name} de la comparaison`}
                      onClick={() => removeCompare(product.slug)}
                      className="absolute right-0 top-0 z-10 flex size-11 items-center justify-center rounded-full bg-white/90 hover:bg-soft"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </button>
                    <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-white">
                      {product.image !== null && cloudName ? (
                        <Image
                          src={buildImageUrl(cloudName, product.image.publicId, 480)}
                          alt={product.image.alt}
                          fill
                          unoptimized
                          sizes="(min-width: 1024px) 22vw, 40vw"
                          className="object-contain p-2"
                        />
                      ) : null}
                    </div>
                  </div>
                  <p className="mt-3 text-sm font-bold text-muted">{product.brand.name}</p>
                  <p className="line-clamp-2 font-bold">
                    <Link href={productPath(product.slug)} className="hover:text-accent">
                      {product.name}
                    </Link>
                  </p>
                  <div className="mt-2">
                    <Price
                      cents={product.priceFromCents}
                      compareAtCents={product.compareAtFromCents}
                      from={product.hasMultiplePrices}
                    />
                  </div>
                  <div className="mt-3">
                    {product.availability === 'OUT_OF_STOCK' ? (
                      <Button variant="outline" size="sm" disabled className="w-full">
                        Indisponible
                      </Button>
                    ) : (
                      <Button asChild variant="outline" size="sm" className="w-full">
                        <Link href={productPath(product.slug)}>
                          {product.hasMultiplePrices ? 'Choisir une option' : 'Voir le produit'}
                        </Link>
                      </Button>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={columns} className="px-4 py-6 text-center text-sm text-muted">
                  Ces produits ont les mêmes caractéristiques.
                </td>
              </tr>
            ) : null}
            {groupRows(visible).map((group) => (
              <FragmentGroup
                key={group.label}
                label={group.label}
                rows={group.rows}
                columns={columns}
              />
            ))}
          </tbody>
        </table>
      </div>
    );
  } else {
    body = null;
  }

  return (
    <>
      <div className="mb-6 mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold lg:text-[40px]">Comparer des produits</h1>
          <p className="mt-1 text-muted">
            {slugs.length} produit{slugs.length > 1 ? 's' : ''} sélectionné
            {slugs.length > 1 ? 's' : ''} ({MAX_COMPARE} maximum).
          </p>
        </div>
        {current?.kind === 'ready' ? (
          <div className="rounded-full border border-line bg-white px-4">
            <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3">
              <span className="text-sm font-medium">Masquer les points communs</span>
              <span className="relative">
                <input
                  type="checkbox"
                  role="switch"
                  checked={hideCommon}
                  onChange={(event) => setHideCommon(event.target.checked)}
                  className="peer sr-only"
                />
                <span className="block h-7 w-12 rounded-full bg-ink/30 transition peer-checked:bg-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent" />
                <span className="absolute left-1 top-1 size-5 rounded-full bg-white transition peer-checked:translate-x-5" />
              </span>
            </label>
          </div>
        ) : null}
      </div>
      {body}
    </>
  );
}

function FragmentGroup({
  label,
  rows,
  columns,
}: {
  label: string;
  rows: CompareRow[];
  columns: number;
}) {
  return (
    <>
      <tr className="bg-page">
        <th
          scope="colgroup"
          colSpan={columns}
          className="px-4 py-2 text-left font-display text-base font-bold"
        >
          {label}
        </th>
      </tr>
      {rows.map((row) => (
        <tr key={row.key} className="border-t border-line">
          <th scope="row" className="px-4 py-3 text-sm font-medium text-muted">
            {row.label}
          </th>
          {row.values.map((value, index) => (
            <td key={index} className="border-l border-line px-4 py-3 text-sm font-medium">
              {value ?? '—'}
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
