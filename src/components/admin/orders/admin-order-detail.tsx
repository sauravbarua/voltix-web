'use client';

import {
  CreditCard,
  PackageCheck,
  RefreshCw,
  Truck,
  TriangleAlert,
  Undo2,
  ClockAlert,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { toast } from 'sonner';

import { OrderImage } from '@/components/account/order-image';
import { OrderTimeline } from '@/components/account/order-timeline';
import { StatusBadge } from '@/components/account/status-badge';
import { ActionDialog } from '@/components/admin/action-dialog';
import { AdminBreadcrumb } from '@/components/admin/admin-breadcrumb';
import { ShipFields } from '@/components/admin/orders/ship-fields';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  deliverOrder,
  fetchAdminOrder,
  shipOrder,
  type ShipInput,
} from '@/features/admin/orders/api';
import type { AdminOrder } from '@/features/admin/orders/schemas';
import { ADMIN_ORDERS_PATH } from '@/features/admin/paths';
import { productHref } from '@/features/cart/totals';
import { errorInfo } from '@/features/checkout/errors';
import { formatDay, formatPhone } from '@/features/orders/display';
import { buildSteps } from '@/features/orders/timeline';
import { formatEuros } from '@/lib/format';
import { routes } from '@/lib/routes';

type LoadStatus = 'loading' | 'ready' | 'missing' | 'error';
type Action = 'ship' | 'deliver' | null;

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

function Notice({
  icon,
  title,
  text,
  tone,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  tone: string;
}) {
  return (
    <div role="status" className={`flex items-start gap-3 rounded-2xl p-4 ${tone}`}>
      <span className="mt-0.5 shrink-0">{icon}</span>
      <div>
        <p className="font-bold">{title}</p>
        <p className="text-sm">{text}</p>
      </div>
    </div>
  );
}

interface AdminOrderDetailProps {
  id: string;
  cloudName: string | undefined;
}

export function AdminOrderDetail({ id, cloudName }: AdminOrderDetailProps) {
  const { replace } = useRouter();
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [order, setOrder] = useState<AdminOrder | null>(null);
  const [tick, setTick] = useState(0);
  const [action, setAction] = useState<Action>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [carrier, setCarrier] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');

  const detailPath = `${ADMIN_ORDERS_PATH}/${encodeURIComponent(id)}`;
  const loginHref = `${routes.login}?next=${encodeURIComponent(detailPath)}`;

  useEffect(() => {
    const controller = new AbortController();
    fetchAdminOrder(id, controller.signal)
      .then((next) => {
        if (controller.signal.aborted) return;
        setOrder(next);
        setStatus('ready');
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const info = errorInfo(error);
        if (info?.status === 401) {
          replace(
            `${routes.login}?next=${encodeURIComponent(`${ADMIN_ORDERS_PATH}/${encodeURIComponent(id)}`)}`,
          );
          return;
        }
        setStatus((current) =>
          current === 'ready' ? current : info?.status === 404 ? 'missing' : 'error',
        );
      });
    return () => controller.abort();
  }, [id, tick, replace]);

  function open(next: Exclude<Action, null>) {
    setActionError(null);
    setAction(next);
  }

  async function confirm() {
    if (action === null) return;
    setBusy(true);
    setActionError(null);
    try {
      if (action === 'ship') {
        const input: ShipInput = {};
        if (carrier.trim()) input.carrier = carrier.trim();
        if (trackingNumber.trim()) input.trackingNumber = trackingNumber.trim();
        setOrder(await shipOrder(id, input));
        toast.success('Commande marquée comme expédiée.');
      } else {
        setOrder(await deliverOrder(id));
        toast.success('Commande marquée comme livrée.');
      }
      setAction(null);
      setCarrier('');
      setTrackingNumber('');
    } catch (error) {
      const info = errorInfo(error);
      if (info?.status === 401) {
        replace(loginHref);
      } else if (info?.code === 'INVALID_ORDER_TRANSITION') {
        // Someone else changed the order first: show it as it is now.
        setActionError('Le statut de cette commande vient de changer. La page est actualisée.');
        setTick((value) => value + 1);
      } else if (info?.status === 403) {
        setActionError('Vous n’avez pas le droit de modifier cette commande.');
      } else {
        setActionError('L’opération a échoué. Réessayez dans un instant.');
      }
    } finally {
      setBusy(false);
    }
  }

  const crumb = { label: order ? `Commande ${order.number}` : 'Commande', href: detailPath };
  const trail = [{ label: 'Commandes', href: ADMIN_ORDERS_PATH }];

  return (
    <div>
      <AdminBreadcrumb trail={trail} current={crumb} />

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
            <Button
              variant="dark"
              onClick={() => {
                setStatus('loading');
                setTick((value) => value + 1);
              }}
            >
              <RefreshCw className="size-5" aria-hidden="true" />
              Réessayer
            </Button>
          ) : (
            <Button asChild variant="dark">
              <Link href={ADMIN_ORDERS_PATH}>Toutes les commandes</Link>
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

          {order.status === 'EXPIRED' ? (
            <Notice
              tone="bg-bad-bg text-bad-ink"
              icon={<ClockAlert className="size-5" aria-hidden="true" />}
              title="Commande expirée"
              text="Le paiement n’a pas été reçu dans les 30 minutes. Le stock a été libéré."
            />
          ) : null}
          {order.status === 'CANCELLED' ? (
            <Notice
              tone="bg-soft text-neutral-ink"
              icon={<Undo2 className="size-5" aria-hidden="true" />}
              title={order.paidAt ? 'Commande annulée et remboursée' : 'Commande annulée'}
              text={
                order.paidAt
                  ? `Le remboursement de ${formatEuros(order.totalCents)} a été demandé au prestataire de paiement.`
                  : 'Le stock réservé a été libéré. Aucun paiement n’a été prélevé.'
              }
            />
          ) : null}

          {order.status === 'PAID' || order.status === 'SHIPPED' ? (
            <div className="flex flex-wrap gap-3">
              {order.status === 'PAID' ? (
                <Button size="sm" variant="primary" onClick={() => open('ship')}>
                  <Truck className="size-5" aria-hidden="true" />
                  Marquer comme expédiée
                </Button>
              ) : (
                <Button size="sm" variant="primary" onClick={() => open('deliver')}>
                  <PackageCheck className="size-5" aria-hidden="true" />
                  Marquer comme livrée
                </Button>
              )}
            </div>
          ) : null}

          <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
            <div className="flex flex-col gap-5">
              <Card title="Suivi">
                <div className="p-5">
                  <OrderTimeline steps={buildSteps(order, false)} />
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
                          <p className="text-[13px] text-muted">Réf. {item.sku}</p>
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
              <Card title="Client">
                <div className="p-5 text-sm">
                  <p className="font-bold">
                    {order.customer.firstName} {order.customer.lastName}
                  </p>
                  <p className="text-muted">{order.email}</p>
                  <p className="text-muted">{formatPhone(order.shippingAddress.phone)}</p>
                  <Link
                    href={`${ADMIN_ORDERS_PATH}?search=${encodeURIComponent(order.email)}`}
                    className="mt-2 inline-flex min-h-11 items-center font-bold underline underline-offset-4 hover:text-accent"
                  >
                    Voir ses commandes
                  </Link>
                </div>
              </Card>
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

      <ActionDialog
        open={action === 'ship'}
        busy={busy}
        error={actionError}
        icon={<Truck className="size-6" aria-hidden="true" />}
        title="Marquer comme expédiée"
        text="Le client recevra un e-mail avec le suivi du colis."
        confirmLabel="Confirmer l’expédition"
        onCancel={() => setAction(null)}
        onConfirm={() => {
          void confirm();
        }}
      >
        <ShipFields
          carrier={carrier}
          trackingNumber={trackingNumber}
          onCarrier={setCarrier}
          onTrackingNumber={setTrackingNumber}
        />
      </ActionDialog>
      <ActionDialog
        open={action === 'deliver'}
        busy={busy}
        error={actionError}
        icon={<PackageCheck className="size-6" aria-hidden="true" />}
        title="Marquer comme livrée ?"
        text="La commande passera au statut « Livrée » et le client pourra donner son avis."
        confirmLabel="Marquer comme livrée"
        onCancel={() => setAction(null)}
        onConfirm={() => {
          void confirm();
        }}
      />
    </div>
  );
}
