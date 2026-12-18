'use client';

import {
  CircleCheck,
  ClockAlert,
  CreditCard,
  Download,
  RefreshCw,
  Star,
  Truck,
  TriangleAlert,
  Undo2,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { productHref } from '@/features/cart/totals';
import { errorInfo } from '@/features/checkout/errors';
import { cancelOrder, fetchOrder } from '@/features/orders/api';
import { formatDay, formatPhone } from '@/features/orders/display';
import type { Order } from '@/features/orders/schemas';
import { buildSteps } from '@/features/orders/timeline';
import { formatEuros } from '@/lib/format';
import { routes } from '@/lib/routes';

import { AccountBreadcrumb } from './account-breadcrumb';
import { CancelOrderDialog } from './cancel-order-dialog';
import { OrderImage } from './order-image';
import { OrderTimeline } from './order-timeline';
import { StatusBadge } from './status-badge';

const POLL_MS = 2000;
const MAX_POLLS = 15;

type LoadStatus = 'loading' | 'ready' | 'missing' | 'error';
type Tone = 'info' | 'ok' | 'warn' | 'bad' | 'neutral';

const TONES: Record<Tone, string> = {
  info: 'bg-info-bg text-info-ink',
  ok: 'bg-ok-bg text-ok-ink',
  warn: 'bg-warn-bg text-warn-ink',
  bad: 'bg-bad-bg text-bad-ink',
  neutral: 'bg-soft text-neutral-ink',
};

function Notice({
  tone,
  role,
  icon,
  title,
  children,
}: {
  tone: Tone;
  role: 'status' | 'alert';
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <div role={role} className={`flex items-start gap-3 rounded-2xl p-4 ${TONES[tone]}`}>
      <span className="mt-0.5 shrink-0">{icon}</span>
      <div>
        <p className="font-bold">{title}</p>
        <div className="text-sm">{children}</div>
      </div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-white">
      <div className="border-b border-line px-5 py-3">
        <h2 className="font-display text-xl font-bold">{title}</h2>
      </div>
      {children}
    </section>
  );
}

interface OrderDetailProps {
  id: string;
  cloudName: string | undefined;
  returning?: boolean;
}

export function OrderDetail({ id, cloudName, returning = false }: OrderDetailProps) {
  const { replace } = useRouter();
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [order, setOrder] = useState<Order | null>(null);
  const [tick, setTick] = useState(0);
  const [polls, setPolls] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const loginHref = `${routes.login}?next=${encodeURIComponent(`${routes.orders}/${id}`)}`;

  useEffect(() => {
    const controller = new AbortController();
    fetchOrder(id, controller.signal)
      .then((next) => {
        if (controller.signal.aborted) return;
        setOrder(next);
        setStatus('ready');
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const info = errorInfo(error);
        if (info?.status === 401) {
          replace(`${routes.login}?next=${encodeURIComponent(`${routes.orders}/${id}`)}`);
          return;
        }
        // A failed refresh keeps showing the order that is already on screen.
        setStatus((current) =>
          current === 'ready' ? current : info?.status === 404 ? 'missing' : 'error',
        );
      });
    return () => controller.abort();
  }, [id, tick, replace]);

  // Back from Stripe: the webhook may need a few seconds to mark the order as paid.
  const waiting = returning && order?.status === 'PENDING_PAYMENT';
  const polling = waiting && polls < MAX_POLLS;
  useEffect(() => {
    if (!polling) return;
    const timer = setTimeout(() => {
      setPolls((value) => value + 1);
      setTick((value) => value + 1);
    }, POLL_MS);
    return () => clearTimeout(timer);
  }, [polling, polls]);

  function retry() {
    setStatus('loading');
    setTick((value) => value + 1);
  }

  async function confirmCancel() {
    setCancelling(true);
    setCancelError(null);
    try {
      setOrder(await cancelOrder(id));
      setConfirming(false);
      toast.success('Commande annulée.');
    } catch (error) {
      const info = errorInfo(error);
      if (info?.status === 401) {
        replace(loginHref);
      } else if (info?.code === 'ORDER_NOT_CANCELLABLE') {
        setCancelError('Cette commande ne peut plus être annulée.');
        setTick((value) => value + 1);
      } else {
        setCancelError('L’annulation a échoué. Réessayez dans un instant.');
      }
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div>
      <AccountBreadcrumb current={order ? `Commande ${order.number}` : 'Commande'} />

      {status === 'loading' ? (
        <div role="status" aria-label="Chargement de la commande" className="flex flex-col gap-5">
          <Skeleton className="h-10 w-2/3" />
          <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
            <div className="flex flex-col gap-5">
              <Skeleton className="h-72 w-full rounded-2xl" />
              <Skeleton className="h-64 w-full rounded-2xl" />
            </div>
            <div className="flex flex-col gap-5">
              <Skeleton className="h-40 w-full rounded-2xl" />
              <Skeleton className="h-40 w-full rounded-2xl" />
            </div>
          </div>
        </div>
      ) : null}

      {status === 'missing' || status === 'error' ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 rounded-3xl border border-line bg-white px-6 py-12 text-center"
        >
          <div className="flex size-20 items-center justify-center rounded-2xl bg-bad-bg text-bad-ink">
            <TriangleAlert className="size-9" aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-bold">Impossible de charger cette commande</h2>
          <p className="max-w-md text-muted">
            Elle n’existe peut-être plus, ou le service ne répond pas.
          </p>
          {status === 'error' ? (
            <Button variant="dark" onClick={retry}>
              <RefreshCw className="size-5" aria-hidden="true" />
              Réessayer
            </Button>
          ) : (
            <Button asChild variant="dark">
              <Link href={routes.orders}>Mes commandes</Link>
            </Button>
          )}
        </div>
      ) : null}

      {status === 'ready' && order ? (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold lg:text-4xl">Commande N° {order.number}</h1>
              <p className="mt-1 text-muted">Passée le {formatDay(order.createdAt)}</p>
            </div>
            <StatusBadge status={order.status} />
          </div>

          {polling ? (
            <Notice
              tone="info"
              role="status"
              title="Paiement en cours de vérification…"
              icon={
                <span
                  className="block size-5 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
                  aria-hidden="true"
                />
              }
            >
              <p>Cela ne prend que quelques secondes. Cette page se met à jour automatiquement.</p>
            </Notice>
          ) : null}
          {waiting && !polling ? (
            <Notice
              tone="warn"
              role="alert"
              title="Paiement non confirmé pour le moment"
              icon={<ClockAlert className="size-5" aria-hidden="true" />}
            >
              <p>
                Nous n’avons pas encore reçu la confirmation de votre paiement. Actualisez la page
                dans un instant.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => {
                  setPolls(0);
                  setTick((value) => value + 1);
                }}
              >
                Actualiser
              </Button>
            </Notice>
          ) : null}
          {returning && order.paidAt && order.status !== 'CANCELLED' ? (
            <Notice
              tone="ok"
              role="status"
              title="Paiement confirmé"
              icon={<CircleCheck className="size-5" aria-hidden="true" />}
            >
              <p>Merci pour votre commande. Un e-mail de confirmation vous a été envoyé.</p>
            </Notice>
          ) : null}
          {order.status === 'EXPIRED' ? (
            <Notice
              tone="bad"
              role="alert"
              title="Commande expirée"
              icon={<ClockAlert className="size-5" aria-hidden="true" />}
            >
              <p>
                Le paiement n’a pas été reçu dans les 30 minutes. Le stock a été libéré, vous pouvez
                repasser commande.
              </p>
            </Notice>
          ) : null}
          {order.status === 'CANCELLED' ? (
            order.paidAt ? (
              <Notice
                tone="neutral"
                role="status"
                title="Commande annulée et remboursée"
                icon={<Undo2 className="size-5" aria-hidden="true" />}
              >
                <p>
                  Le remboursement de {formatEuros(order.totalCents)} apparaîtra sur votre moyen de
                  paiement sous 5 à 10 jours ouvrés.
                </p>
              </Notice>
            ) : (
              <Notice
                tone="neutral"
                role="status"
                title="Commande annulée"
                icon={<Undo2 className="size-5" aria-hidden="true" />}
              >
                <p>Le stock réservé a été libéré. Aucun paiement n’a été prélevé.</p>
              </Notice>
            )
          ) : null}

          {order.paidAt || order.canCancel ? (
            <div className="flex flex-wrap gap-3">
              {order.paidAt ? (
                <Button asChild variant="dark" size="sm">
                  <a href={`/api/v1/orders/${encodeURIComponent(order.id)}/invoice`} download>
                    <Download className="size-5" aria-hidden="true" />
                    Télécharger la facture
                  </a>
                </Button>
              ) : null}
              {order.canCancel ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setCancelError(null);
                    setConfirming(true);
                  }}
                >
                  Annuler la commande
                </Button>
              ) : null}
            </div>
          ) : null}

          <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
            <div className="flex flex-col gap-5">
              <Card title="Suivi">
                <div className="p-5">
                  <OrderTimeline steps={buildSteps(order, Boolean(polling))} />
                </div>
              </Card>
              <Card title="Articles">
                <div className="px-5 pb-5">
                  <ul className="divide-y divide-line">
                    {order.items.map((item) => (
                      <li key={item.id} className="flex items-center gap-4 py-4">
                        <Link
                          href={productHref(item.productSlug)}
                          aria-hidden="true"
                          tabIndex={-1}
                          className="block w-16 shrink-0 overflow-hidden rounded-xl sm:w-20"
                        >
                          <OrderImage
                            image={item.image}
                            name={item.productName}
                            cloudName={cloudName}
                          />
                        </Link>
                        <div className="min-w-0 flex-1">
                          <p className="font-bold leading-snug">
                            <Link
                              href={productHref(item.productSlug)}
                              className="hover:text-accent"
                            >
                              {item.productName}
                            </Link>
                          </p>
                          <p className="text-sm text-muted">
                            {item.variantLabel} · Qté {item.quantity} ·{' '}
                            {formatEuros(item.unitPriceCents)} l’unité
                          </p>
                          {item.canReview ? (
                            <Link
                              href={`${productHref(item.productSlug)}#avis`}
                              className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-sm font-bold underline underline-offset-4 hover:text-accent"
                            >
                              <Star className="size-4" aria-hidden="true" />
                              Donner mon avis
                            </Link>
                          ) : null}
                        </div>
                        <p className="whitespace-nowrap font-bold">
                          {formatEuros(item.lineTotalCents)}
                        </p>
                      </li>
                    ))}
                  </ul>
                  <dl className="mt-2 flex flex-col gap-2 border-t border-line pt-4 text-sm sm:ml-auto sm:max-w-xs">
                    <div className="flex justify-between">
                      <dt className="text-muted">Sous-total</dt>
                      <dd className="font-bold">{formatEuros(order.subtotalCents)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted">Livraison</dt>
                      <dd className="font-bold">
                        {order.shippingCents === 0 ? 'Offerte' : formatEuros(order.shippingCents)}
                      </dd>
                    </div>
                    <div className="flex justify-between border-t border-line pt-3 text-base">
                      <dt className="font-bold">Total TTC</dt>
                      <dd className="font-display text-2xl font-extrabold">
                        {formatEuros(order.totalCents)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted">dont TVA (20 %)</dt>
                      <dd>{formatEuros(order.vatIncludedCents)}</dd>
                    </div>
                  </dl>
                </div>
              </Card>
            </div>

            <div className="flex flex-col gap-5">
              <Card title="Adresse de livraison">
                <div className="p-5">
                  <address className="not-italic text-muted">
                    {order.shippingAddress.firstName} {order.shippingAddress.lastName}
                    <br />
                    {order.shippingAddress.line1}
                    {order.shippingAddress.line2 ? (
                      <>
                        <br />
                        {order.shippingAddress.line2}
                      </>
                    ) : null}
                    <br />
                    {order.shippingAddress.postalCode} {order.shippingAddress.city}, France
                    <br />
                    {formatPhone(order.shippingAddress.phone)}
                  </address>
                </div>
              </Card>
              {order.tracking && (order.tracking.carrier || order.tracking.trackingNumber) ? (
                <Card title="Suivi du colis">
                  <div className="flex flex-wrap items-center gap-3 p-5">
                    <span className="flex size-11 items-center justify-center rounded-full bg-info-bg text-info-ink">
                      <Truck className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                      {order.tracking.carrier ? (
                        <p className="font-bold">{order.tracking.carrier}</p>
                      ) : null}
                      {order.tracking.trackingNumber ? (
                        <p className="text-sm text-muted">
                          N° de suivi{' '}
                          <span className="font-mono text-ink">
                            {order.tracking.trackingNumber}
                          </span>
                        </p>
                      ) : null}
                    </div>
                  </div>
                </Card>
              ) : null}
              <Card title="Paiement">
                <dl className="flex flex-col gap-2 p-5 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted">Moyen</dt>
                    <dd className="flex items-center gap-1.5 font-bold">
                      <CreditCard className="size-4" aria-hidden="true" />
                      Paiement par carte (Stripe)
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted">Montant</dt>
                    <dd className="font-bold">{formatEuros(order.totalCents)}</dd>
                  </div>
                </dl>
              </Card>
            </div>
          </div>
        </div>
      ) : null}

      <CancelOrderDialog
        open={confirming}
        busy={cancelling}
        error={cancelError}
        onKeep={() => setConfirming(false)}
        onConfirm={() => {
          void confirmCancel();
        }}
      />
    </div>
  );
}
