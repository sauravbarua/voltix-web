'use client';

import { ArrowRight, PackageOpen, RefreshCw, TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { errorInfo } from '@/features/checkout/errors';
import { formatDay } from '@/features/orders/display';
import { fetchOrders } from '@/features/orders/api';
import type { OrderPage } from '@/features/orders/schemas';
import { formatEuros } from '@/lib/format';
import { routes } from '@/lib/routes';

import { AccountBreadcrumb } from './account-breadcrumb';
import { OrderImage } from './order-image';
import { OrdersPagination } from './orders-pagination';
import { StatusBadge } from './status-badge';

type LoadStatus = 'loading' | 'error' | 'ready';

interface OrdersListProps {
  page: number;
  cloudName: string | undefined;
}

const MAX_THUMBS = 4;

export function OrdersList({ page, cloudName }: OrdersListProps) {
  const { replace } = useRouter();
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [attempt, setAttempt] = useState(0);
  const [data, setData] = useState<OrderPage | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchOrders(page, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        if (result.items.length === 0 && result.total > 0) {
          // A page past the end: go to the last one.
          replace(`${routes.orders}?page=${Math.ceil(result.total / result.pageSize)}`);
          return;
        }
        setData(result);
        setStatus('ready');
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (errorInfo(error)?.status === 401) {
          replace(`${routes.login}?next=${encodeURIComponent(routes.orders)}`);
          return;
        }
        setStatus('error');
      });
    return () => controller.abort();
  }, [page, attempt, replace]);

  function retry() {
    setStatus('loading');
    setAttempt((value) => value + 1);
  }

  return (
    <div>
      <AccountBreadcrumb current="Commandes" />
      <h1 className="mb-5 text-3xl font-bold lg:text-4xl">Mes commandes</h1>

      {status === 'loading' ? (
        <div role="status" aria-label="Chargement des commandes" className="flex flex-col gap-3">
          {[0, 1, 2, 3].map((key) => (
            <Skeleton key={key} className="h-[84px] w-full rounded-2xl" />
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
          <h2 className="text-2xl font-bold">Impossible de charger vos commandes</h2>
          <p className="max-w-md text-muted">Réessayez dans un instant.</p>
          <Button variant="dark" onClick={retry}>
            <RefreshCw className="size-5" aria-hidden="true" />
            Réessayer
          </Button>
        </div>
      ) : null}

      {status === 'ready' && data && data.total === 0 ? (
        <div
          role="status"
          className="flex flex-col items-center gap-4 rounded-3xl border border-line bg-white px-6 py-12 text-center"
        >
          <div className="flex size-20 items-center justify-center rounded-2xl bg-tone-2">
            <PackageOpen className="size-9" aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-bold">Aucune commande pour le moment</h2>
          <p className="max-w-md text-muted">
            Vos prochaines commandes apparaîtront ici, avec leur suivi et leur facture.
          </p>
          <Button asChild variant="primary">
            <Link href={routes.home}>Découvrir les produits</Link>
          </Button>
        </div>
      ) : null}

      {status === 'ready' && data && data.total > 0 ? (
        <>
          <div className="flex flex-col gap-3">
            {data.items.map((order) => {
              const extra = order.items.length - MAX_THUMBS;
              return (
                <article
                  key={order.id}
                  className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border border-line bg-white p-5"
                >
                  <div className="min-w-40 flex-1">
                    <p className="font-bold">N° {order.number}</p>
                    <p className="text-sm text-muted">{formatDay(order.createdAt)}</p>
                  </div>
                  <ul aria-label="Articles de la commande" className="flex -space-x-2">
                    {order.items.slice(0, MAX_THUMBS).map((item) => (
                      <li
                        key={item.id}
                        className="w-12 overflow-hidden rounded-lg border-2 border-white"
                      >
                        <OrderImage
                          image={item.image}
                          name={item.productName}
                          cloudName={cloudName}
                          width={96}
                        />
                      </li>
                    ))}
                    {extra > 0 ? (
                      <li className="flex w-12 items-center justify-center rounded-lg border-2 border-white bg-soft text-xs font-bold">
                        +{extra}
                      </li>
                    ) : null}
                  </ul>
                  <StatusBadge status={order.status} />
                  <p className="min-w-24 text-right font-bold">{formatEuros(order.totalCents)}</p>
                  <Link
                    href={`${routes.orders}/${order.id}`}
                    aria-label={`Voir la commande ${order.number}`}
                    className="inline-flex min-h-11 items-center gap-1.5 font-bold underline underline-offset-4 hover:text-accent"
                  >
                    Voir
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>
          <OrdersPagination page={data.page} totalPages={Math.ceil(data.total / data.pageSize)} />
        </>
      ) : null}
    </div>
  );
}
