'use client';

import { RefreshCw, Search, ShoppingBag, TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';

import { StatusBadge } from '@/components/account/status-badge';
import { Pagination } from '@/components/catalog/pagination';
import { EmptyPanel } from '@/components/home/panels';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchAdminOrders } from '@/features/admin/orders/api';
import { formatShortDay } from '@/features/admin/orders/format';
import {
  DEFAULT_PARAMS,
  PAGE_SIZES,
  STATUS_FILTERS,
  adminOrdersHref,
  hasFilters,
  statusFromValue,
  type AdminOrdersParams,
} from '@/features/admin/orders/query';
import { adminOrderPath } from '@/features/admin/paths';
import type { AdminOrderPage } from '@/features/admin/orders/schemas';
import { totalPagesOf } from '@/features/catalog/listing-query';
import { errorInfo } from '@/features/checkout/errors';
import { normalizeQuery } from '@/features/search/query';
import { ApiError } from '@/lib/api/errors';
import { formatEuros } from '@/lib/format';
import { routes } from '@/lib/routes';

type Outcome =
  | { key: string; kind: 'ready'; page: AdminOrderPage }
  | { key: string; kind: 'error'; requestId: string | null };

const FIELD =
  'min-h-11 rounded-lg border-[1.5px] border-ink/30 bg-white px-3 text-sm focus:border-ink focus-visible:outline-none';

export function AdminOrdersView({ params }: { params: AdminOrdersParams }) {
  const { push, replace } = useRouter();
  const [attempt, setAttempt] = useState(0);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const key = `${adminOrdersHref(params, { page: params.page })}#${attempt}`;

  useEffect(() => {
    const controller = new AbortController();
    fetchAdminOrders(params, controller.signal)
      .then((page) => {
        if (!controller.signal.aborted) setOutcome({ key, kind: 'ready', page });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (errorInfo(error)?.status === 401) {
          replace(
            `${routes.login}?next=${encodeURIComponent(adminOrdersHref(params, { page: params.page }))}`,
          );
          return;
        }
        const requestId = error instanceof ApiError && error.requestId ? error.requestId : null;
        setOutcome({ key, kind: 'error', requestId });
      });
    return () => controller.abort();
  }, [key, params, replace]);

  const current = outcome !== null && outcome.key === key ? outcome : null;
  const resetHref = adminOrdersHref({ ...DEFAULT_PARAMS, pageSize: params.pageSize });

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get('search');
    push(
      adminOrdersHref(params, { search: normalizeQuery(typeof value === 'string' ? value : null) }),
    );
  }

  const filters = (
    <div className="flex flex-wrap items-end gap-3 border-b border-line p-4">
      <form role="search" onSubmit={submitSearch} className="relative min-w-52 flex-1">
        <label htmlFor="o-q" className="sr-only">
          N° de commande, client, e-mail
        </label>
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
          <Search className="size-4" aria-hidden="true" />
        </span>
        <input
          key={params.search ?? ''}
          id="o-q"
          name="search"
          type="search"
          maxLength={100}
          defaultValue={params.search ?? ''}
          placeholder="N° de commande, client, e-mail"
          className="min-h-11 w-full rounded-lg border border-ink/30 bg-white pl-10 pr-3 text-sm placeholder:text-muted focus:border-ink focus-visible:outline-none"
        />
      </form>
      <div className="flex min-w-40 flex-col gap-1.5">
        <label htmlFor="o-st" className="text-sm font-bold">
          Statut
        </label>
        <select
          id="o-st"
          value={params.status ?? ''}
          onChange={(event) =>
            push(adminOrdersHref(params, { status: statusFromValue(event.target.value) }))
          }
          className={FIELD}
        >
          {STATUS_FILTERS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  let body;
  if (current === null) {
    body = (
      <div role="status" aria-label="Chargement des commandes" className="flex flex-col gap-3 p-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  } else if (current.kind === 'error') {
    body = (
      <div role="alert" className="flex flex-col items-center gap-4 px-6 py-12 text-center">
        <div className="flex size-20 items-center justify-center rounded-2xl bg-bad-bg text-bad-ink">
          <TriangleAlert className="size-9" aria-hidden="true" />
        </div>
        <h2 className="text-2xl font-bold">Impossible de charger les commandes</h2>
        <p className="max-w-md text-muted">
          {current.requestId ? `Réf. requête : ${current.requestId}` : 'Réessayez dans un instant.'}
        </p>
        <Button variant="dark" onClick={() => setAttempt((value) => value + 1)}>
          <RefreshCw className="size-5" aria-hidden="true" />
          Réessayer
        </Button>
      </div>
    );
  } else if (current.page.items.length === 0) {
    body = (
      <div className="p-4">
        <EmptyPanel
          icon={ShoppingBag}
          title="Aucune commande trouvée"
          text={
            hasFilters(params)
              ? 'Modifiez le statut ou la recherche.'
              : 'Les commandes apparaîtront ici.'
          }
        >
          {hasFilters(params) ? (
            <Button asChild variant="outline" size="sm">
              <Link href={resetHref}>Réinitialiser les filtres</Link>
            </Button>
          ) : null}
        </EmptyPanel>
      </div>
    );
  } else {
    const { items, page, pageSize, total } = current.page;
    body = (
      <>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <caption className="sr-only">Liste des commandes</caption>
            <thead className="border-b border-line bg-page/60">
              <tr>
                <th
                  scope="col"
                  className="h-11 whitespace-nowrap px-4 text-[13px] font-bold text-muted"
                >
                  N°
                </th>
                <th
                  scope="col"
                  className="h-11 whitespace-nowrap px-4 text-[13px] font-bold text-muted"
                >
                  Date
                </th>
                <th
                  scope="col"
                  className="h-11 whitespace-nowrap px-4 text-[13px] font-bold text-muted"
                >
                  Client
                </th>
                <th
                  scope="col"
                  className="h-11 whitespace-nowrap px-4 text-[13px] font-bold text-muted"
                >
                  Statut
                </th>
                <th
                  scope="col"
                  className="h-11 whitespace-nowrap px-4 text-right text-[13px] font-bold text-muted"
                >
                  Total
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {items.map((order) => (
                <tr key={order.id} className="h-12 hover:bg-page/60">
                  <th scope="row" className="px-4">
                    <Link
                      href={adminOrderPath(order.id)}
                      className="font-bold hover:text-accent hover:underline"
                    >
                      {order.number}
                    </Link>
                  </th>
                  <td className="whitespace-nowrap px-4 text-muted">
                    {formatShortDay(order.createdAt)}
                  </td>
                  <td className="px-4">{order.customerName}</td>
                  <td className="px-4">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-4 text-right font-bold">{formatEuros(order.totalCents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line p-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="o-size" className="text-sm font-bold">
              Lignes par page
            </label>
            <select
              id="o-size"
              value={params.pageSize}
              onChange={(event) =>
                push(adminOrdersHref(params, { pageSize: Number(event.target.value) }))
              }
              className={FIELD}
            >
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>
          <p className="text-sm text-muted" aria-live="polite">
            {total} commande{total > 1 ? 's' : ''}
          </p>
          <div className="flex-1">
            <Pagination
              page={page}
              totalPages={totalPagesOf(total, pageSize)}
              hrefFor={(next) => adminOrdersHref(params, { page: next })}
            />
          </div>
        </div>
      </>
    );
  }

  return (
    <section className="rounded-2xl border border-line bg-white">
      {filters}
      {body}
    </section>
  );
}
