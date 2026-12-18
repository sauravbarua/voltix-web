'use client';

import { ShoppingCart, X } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { CartThumb } from '@/components/cart/cart-thumb';
import { Popover } from '@/components/layout/popover';
import { Button } from '@/components/ui/button';
import { cartErrorMessage } from '@/features/cart/errors';
import type { CartLine } from '@/features/cart/schemas';
import { removeLine, retryCart, useCart } from '@/features/cart/store';
import { itemsLabel, productHref } from '@/features/cart/totals';
import { formatEuros } from '@/lib/format';
import { routes } from '@/lib/routes';

function MiniCartLine({
  line,
  cloudName,
  disabled,
}: {
  line: CartLine;
  cloudName: string | undefined;
  disabled: boolean;
}) {
  async function remove() {
    try {
      await removeLine(line.id);
    } catch (error) {
      toast.error(cartErrorMessage(error));
    }
  }

  return (
    <li className="flex gap-3 py-3">
      <Link
        href={productHref(line.productSlug)}
        className="w-14 shrink-0 overflow-hidden rounded-lg"
      >
        <CartThumb image={line.image} cloudName={cloudName} width={112} label={line.productName} />
      </Link>
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-sm font-bold">{line.productName}</p>
        <p className="mt-0.5 text-sm text-muted">
          Qté {line.quantity} × {formatEuros(line.unitPriceCents)}
        </p>
      </div>
      <div className="flex flex-col items-end justify-between">
        <p className="text-sm font-bold">{formatEuros(line.lineTotalCents)}</p>
        <button
          type="button"
          disabled={disabled}
          onClick={() => void remove()}
          className="flex size-9 items-center justify-center rounded-full hover:bg-soft disabled:opacity-40"
          aria-label={`Retirer ${line.productName} du panier`}
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}

/** The cart button of the header and its small cart panel. */
export function CartMenu({ cloudName }: { cloudName?: string | undefined }) {
  const { status, cart, busy } = useCart();
  const lines = cart?.lines ?? [];
  const count = cart?.itemCount ?? 0;

  return (
    <Popover
      triggerClassName="relative flex min-h-11 items-center gap-2 rounded-full bg-ink px-4 text-sm font-bold text-page hover:bg-black"
      panelClassName="w-[min(92vw,400px)]"
      trigger={
        <>
          <ShoppingCart className="size-5" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Panier</span>
          {count > 0 ? (
            <>
              <span
                className="rounded-full bg-accent px-2 text-[13px] text-white"
                aria-hidden="true"
              >
                {count}
              </span>
              <span className="sr-only">{itemsLabel(count)} dans le panier</span>
            </>
          ) : null}
        </>
      }
    >
      <div className="p-4">
        <p className="font-display text-xl font-bold">Mon panier</p>
        {status === 'loading' ? (
          <p role="status" className="py-8 text-center text-muted">
            Chargement…
          </p>
        ) : status === 'error' && cart === null ? (
          <div className="flex flex-col items-center gap-3 py-8 text-center">
            <p className="font-bold">Impossible de charger votre panier.</p>
            <Button type="button" variant="outline" size="sm" onClick={() => void retryCart()}>
              Réessayer
            </Button>
          </div>
        ) : lines.length > 0 && cart ? (
          <>
            <ul className="mt-2 max-h-72 divide-y divide-line overflow-y-auto">
              {lines.map((line) => (
                <MiniCartLine key={line.id} line={line} cloudName={cloudName} disabled={busy} />
              ))}
            </ul>
            <div className="mt-3 flex items-baseline justify-between border-t border-line pt-3">
              <span className="text-muted">Sous-total</span>
              <span className="font-display text-xl font-extrabold">
                {formatEuros(cart.totals.subtotalCents)}
              </span>
            </div>
            <div className="mt-3">
              <Button asChild size="sm" className="w-full">
                <Link href={routes.cart}>Voir le panier</Link>
              </Button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-3 py-8 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-soft">
              <ShoppingCart className="size-6" aria-hidden="true" />
            </span>
            <p className="font-bold">Votre panier est vide</p>
            <Button asChild variant="outline" size="sm">
              <Link href={routes.search}>Découvrir les produits</Link>
            </Button>
          </div>
        )}
      </div>
    </Popover>
  );
}
