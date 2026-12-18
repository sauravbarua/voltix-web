import { Lock, Truck } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import type { Cart } from '@/features/cart/schemas';
import { blocksCheckout, shippingProgress } from '@/features/cart/totals';
import { formatEuros } from '@/lib/format';
import { routes } from '@/lib/routes';

interface CartSummaryProps {
  cart: Cart;
  signedIn: boolean;
}

export function CartSummary({ cart, signedIn }: CartSummaryProps) {
  const { totals } = cart;
  const progress = shippingProgress(totals);
  const blocked = blocksCheckout(cart.lines);
  const loginHref = `${routes.login}?next=${encodeURIComponent(routes.cart)}`;

  return (
    <aside
      aria-labelledby="recap"
      className="flex flex-col gap-5 rounded-3xl border border-line bg-white p-6 lg:sticky lg:top-40"
    >
      <h2 id="recap" className="text-2xl font-bold">
        Récapitulatif
      </h2>
      <div className="rounded-2xl bg-page p-4">
        {progress.free ? (
          <p className="flex items-center gap-2 text-sm font-bold">
            <Truck className="size-4" aria-hidden="true" />
            Livraison offerte
          </p>
        ) : (
          <p className="text-sm">
            <strong>Plus que {formatEuros(progress.remainingCents)}</strong> pour la livraison
            offerte
          </p>
        )}
        <div
          className="mt-3 h-2.5 overflow-hidden rounded-full bg-soft"
          role="progressbar"
          aria-valuenow={progress.percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Progression vers la livraison offerte"
        >
          <div className="h-full rounded-full bg-ink" style={{ width: `${progress.percent}%` }} />
        </div>
      </div>
      <dl className="flex flex-col gap-3">
        <div className="flex justify-between">
          <dt className="text-muted">Sous-total</dt>
          <dd className="font-bold">{formatEuros(totals.subtotalCents)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">Livraison</dt>
          <dd className="font-bold">
            {totals.shippingCents === 0 ? 'Offerte' : formatEuros(totals.shippingCents)}
          </dd>
        </div>
        <div className="flex justify-between border-t border-line pt-4">
          <dt className="font-bold">Total TTC</dt>
          <dd className="font-display text-2xl font-extrabold">{formatEuros(totals.totalCents)}</dd>
        </div>
        <div className="flex justify-between text-sm">
          <dt className="text-muted">dont TVA (20&nbsp;%)</dt>
          <dd>{formatEuros(totals.vatIncludedCents)}</dd>
        </div>
      </dl>
      {signedIn ? (
        blocked ? (
          <>
            <Button type="button" disabled className="w-full !min-h-14 text-lg">
              Passer la commande
            </Button>
            <p className="text-center text-sm text-muted">
              Ajustez les quantités signalées pour continuer.
            </p>
          </>
        ) : (
          <Button asChild className="w-full !min-h-14 text-lg">
            <Link href={routes.checkout}>Passer la commande</Link>
          </Button>
        )
      ) : (
        <Button asChild className="w-full !min-h-14 text-lg">
          <Link href={loginHref}>Se connecter pour commander</Link>
        </Button>
      )}
      <p className="flex items-center justify-center gap-2 text-sm text-muted">
        <Lock className="size-4" aria-hidden="true" />
        Paiement sécurisé par Stripe
      </p>
    </aside>
  );
}
