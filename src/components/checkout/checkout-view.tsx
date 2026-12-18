'use client';

import { Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { Cart } from '@/features/cart/schemas';
import { fetchAddresses, fetchCheckoutCart, placeOrder } from '@/features/checkout/api';
import {
  checkoutBanner,
  errorInfo,
  type CheckoutBanner,
  type CheckoutBannerKind,
} from '@/features/checkout/errors';
import { checkoutSignature, createKeyHolder } from '@/features/checkout/idempotency';
import type { Address } from '@/features/checkout/schemas';
import { stockProblem } from '@/features/checkout/stock';
import { formatEuros } from '@/lib/format';
import { routes } from '@/lib/routes';

import { AddressForm } from './address-form';
import { AddressPicker } from './address-picker';
import { CheckoutBannerView } from './checkout-banner';
import { OrderSummary } from './order-summary';

const LOGIN_HREF = `${routes.login}?next=${encodeURIComponent(routes.checkout)}`;

const BLOCKING: readonly CheckoutBannerKind[] = [
  'unverified',
  'stock',
  'empty',
  'payment',
  'pending',
];

const HINTS: Partial<Record<CheckoutBannerKind, string>> = {
  unverified: 'Vérifiez votre adresse e-mail pour pouvoir payer.',
  stock: 'Retirez l’article en rupture de stock depuis le panier pour continuer.',
  empty: 'Ajoutez des articles à votre panier pour continuer.',
  payment: 'Le paiement est momentanément indisponible.',
  pending: 'Un paiement est déjà en cours pour cette commande.',
};

const defaultRedirect = (url: string): void => {
  window.location.assign(url);
};

type LoadStatus = 'loading' | 'error' | 'ready';

export interface CheckoutViewProps {
  cloudName?: string | undefined;
  redirect?: (url: string) => void;
}

export function CheckoutView({ cloudName, redirect = defaultRedirect }: CheckoutViewProps) {
  const { replace } = useRouter();
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [attempt, setAttempt] = useState(0);
  const [cart, setCart] = useState<Cart | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [banner, setBanner] = useState<CheckoutBanner | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [keys] = useState(() => createKeyHolder());

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([fetchCheckoutCart(controller.signal), fetchAddresses(controller.signal)])
      .then(([nextCart, nextAddresses]) => {
        if (controller.signal.aborted) return;
        if (nextCart.lines.length === 0) {
          replace(routes.cart);
          return;
        }
        setCart(nextCart);
        setAddresses(nextAddresses);
        setSelectedId(
          (nextAddresses.find((item) => item.isDefault) ?? nextAddresses[0])?.id ?? null,
        );
        setStatus('ready');
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (errorInfo(error)?.status === 401) {
          replace(LOGIN_HREF);
          return;
        }
        setStatus('error');
      });
    return () => controller.abort();
  }, [attempt, replace]);

  function retryLoad() {
    setStatus('loading');
    setAttempt((value) => value + 1);
  }

  function handleCreated(address: Address) {
    setAddresses((current) => [
      ...(address.isDefault ? current.map((item) => ({ ...item, isDefault: false })) : current),
      address,
    ]);
    setSelectedId(address.id);
    setAdding(false);
  }

  const problem = cart ? stockProblem(cart) : null;
  const shown: CheckoutBanner | null =
    banner ?? (problem ? { kind: 'stock', message: problem } : null);
  const blocked = shown !== null && BLOCKING.includes(shown.kind);
  const canPay = cart !== null && selectedId !== null && !blocked && !submitting;
  const hint = shown ? (HINTS[shown.kind] ?? null) : null;

  async function pay() {
    if (!cart || !selectedId || submitting) return;
    setBanner(null);
    setSubmitting(true);
    try {
      const key = keys.keyFor(checkoutSignature(selectedId, cart.lines));
      const result = await placeOrder(selectedId, key);
      redirect(result.checkoutUrl ?? `${routes.orders}/${result.order.id}`);
    } catch (error) {
      const next = checkoutBanner(error);
      if (next.kind === 'auth') {
        replace(LOGIN_HREF);
        return;
      }
      setBanner(next);
      setSubmitting(false);
    }
  }

  const noAddress = status === 'ready' && addresses.length === 0;

  return (
    <div className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-8 sm:px-6 lg:py-12">
      <header className="mb-8 flex flex-col gap-4">
        <h1 className="font-display text-3xl font-bold text-ink sm:text-4xl">Commande</h1>
        <ol aria-label="Étapes de la commande" className="flex items-center gap-2 text-sm">
          <li
            aria-current="step"
            className="rounded-full bg-ink px-3 py-1 font-semibold text-white"
          >
            1 · Livraison
          </li>
          <li className="rounded-full bg-soft px-3 py-1 text-neutral-ink">2 · Paiement</li>
        </ol>
      </header>

      {status === 'loading' ? (
        <div
          role="status"
          aria-label="Chargement de la commande"
          className="grid gap-8 lg:grid-cols-[1fr_400px]"
        >
          <div className="flex flex-col gap-4">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
          <Skeleton className="h-96 w-full" />
        </div>
      ) : null}

      {status === 'error' ? (
        <div role="alert" className="flex flex-col items-start gap-3 rounded-2xl bg-soft p-6">
          <h2 className="font-display text-xl font-bold text-ink">
            Impossible de charger votre commande
          </h2>
          <p className="text-neutral-ink">Votre panier est conservé. Réessayez dans un instant.</p>
          <Button variant="outline" onClick={retryLoad}>
            Réessayer
          </Button>
        </div>
      ) : null}

      {status === 'ready' && cart ? (
        <div className="grid gap-8 lg:grid-cols-[1fr_400px] lg:items-start">
          <div className="flex flex-col gap-6">
            {shown ? (
              <CheckoutBannerView
                banner={shown}
                onRetry={() => {
                  void pay();
                }}
              />
            ) : null}
            {noAddress ? (
              <section className="flex flex-col gap-4 rounded-2xl border-[1.5px] border-line bg-white p-6">
                <h2 className="font-display text-2xl font-bold text-ink">
                  Ajoutez une adresse de livraison
                </h2>
                <p className="text-neutral-ink">Vous n’avez pas encore d’adresse enregistrée.</p>
                <AddressForm onCreated={handleCreated} />
              </section>
            ) : (
              <>
                <AddressPicker
                  addresses={addresses}
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                  onAdd={() => setAdding(true)}
                  showAdd={!adding}
                />
                {adding ? (
                  <section className="flex flex-col gap-4 rounded-2xl border-[1.5px] border-line bg-white p-6">
                    <h2 className="font-display text-xl font-bold text-ink">Nouvelle adresse</h2>
                    <AddressForm onCreated={handleCreated} onCancel={() => setAdding(false)} />
                  </section>
                ) : null}
              </>
            )}
          </div>

          <OrderSummary cart={cart} cloudName={cloudName}>
            <p className="text-sm text-neutral-ink">
              Le stock de vos articles est réservé pendant{' '}
              <strong className="text-ink">30 minutes</strong> après le début du paiement.
            </p>
            <div className="flex flex-col gap-2">
              <Button
                variant="dark"
                className="w-full"
                disabled={!canPay}
                loading={submitting}
                aria-describedby="pay-hint"
                onClick={() => {
                  void pay();
                }}
              >
                {submitting ? (
                  'Redirection vers Stripe…'
                ) : (
                  <>
                    <Lock className="size-4" aria-hidden="true" />
                    Payer {formatEuros(cart.totals.totalCents)}
                  </>
                )}
              </Button>
              <p id="pay-hint" className="text-center text-sm text-neutral-ink">
                {hint ?? 'Vous serez redirigé vers Stripe pour payer en toute sécurité.'}
              </p>
            </div>
          </OrderSummary>
        </div>
      ) : null}
    </div>
  );
}
