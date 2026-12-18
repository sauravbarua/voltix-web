'use client';

import { RefreshCw, ShoppingCart, TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { CartLineRow } from '@/components/cart/cart-line-row';
import { CartSummary } from '@/components/cart/cart-summary';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useSession } from '@/features/auth/session';
import { cartErrorMessage } from '@/features/cart/errors';
import type { CartLine } from '@/features/cart/schemas';
import { changeQuantity, removeLine, retryCart, useCart } from '@/features/cart/store';
import { itemsLabel } from '@/features/cart/totals';
import { routes } from '@/lib/routes';

function Notice({
  icon: Icon,
  tone,
  title,
  children,
}: {
  icon: typeof ShoppingCart;
  tone: 'neutral' | 'bad';
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div
      role={tone === 'bad' ? 'alert' : 'status'}
      className="flex flex-col items-center gap-4 rounded-3xl border border-line bg-white px-6 py-12 text-center"
    >
      <div
        className={`flex size-20 items-center justify-center rounded-2xl ${tone === 'bad' ? 'bg-bad-bg text-bad-ink' : 'bg-tone-1'}`}
      >
        <Icon className="size-9" aria-hidden="true" />
      </div>
      <h2 className="text-2xl font-bold">{title}</h2>
      {children}
    </div>
  );
}

function CartSkeleton() {
  return (
    <div aria-busy="true" className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="flex flex-col gap-5" aria-hidden="true">
        {[0, 1, 2].map((item) => (
          <div key={item} className="flex gap-4">
            <Skeleton className="size-24 !rounded-xl" />
            <div className="flex flex-1 flex-col gap-3">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-11 w-32 !rounded-full" />
            </div>
          </div>
        ))}
      </div>
      <Skeleton className="h-80 !rounded-3xl" aria-hidden="true" />
    </div>
  );
}

export function CartView({ cloudName }: { cloudName?: string | undefined }) {
  const session = useSession();
  const { status, cart, busy } = useCart();
  const signedIn = session.status === 'user';
  const lines = cart?.lines ?? [];

  async function onQuantity(line: CartLine, quantity: number) {
    try {
      await changeQuantity(line.id, quantity);
    } catch (error) {
      toast.error(cartErrorMessage(error));
    }
  }

  async function onRemove(line: CartLine) {
    try {
      await removeLine(line.id);
      toast.success('Article retiré du panier.');
    } catch (error) {
      toast.error(cartErrorMessage(error));
    }
  }

  let body: React.ReactNode;
  if (cart === null && (status === 'idle' || status === 'loading')) {
    body = <CartSkeleton />;
  } else if (cart === null && status === 'error') {
    body = (
      <Notice icon={TriangleAlert} tone="bad" title="Impossible de charger votre panier">
        <p className="max-w-md text-muted">
          Vos articles sont conservés. Réessayez dans un instant.
        </p>
        <Button type="button" variant="dark" onClick={() => void retryCart()}>
          <RefreshCw className="size-5" aria-hidden="true" />
          Réessayer
        </Button>
      </Notice>
    );
  } else if (cart === null || lines.length === 0) {
    body = (
      <Notice icon={ShoppingCart} tone="neutral" title="Votre panier est vide">
        <p className="max-w-md text-muted">Ajoutez des produits pour commencer votre commande.</p>
        <Button asChild>
          <Link href={routes.home}>Découvrir les produits</Link>
        </Button>
      </Notice>
    );
  } else {
    body = (
      <div className="grid gap-8 lg:grid-cols-[1fr_380px] lg:gap-10">
        <section aria-label="Articles du panier">
          <ul className="divide-y divide-line border-y border-line">
            {lines.map((line) => (
              <CartLineRow
                key={line.id}
                line={line}
                cloudName={cloudName}
                disabled={busy}
                onQuantity={(target, quantity) => void onQuantity(target, quantity)}
                onRemove={(target) => void onRemove(target)}
              />
            ))}
          </ul>
          <Link
            href={routes.home}
            className="mt-6 inline-flex min-h-11 items-center gap-2 font-bold hover:text-accent"
          >
            Continuer mes achats
          </Link>
        </section>
        <CartSummary cart={cart} signedIn={signedIn} />
      </div>
    );
  }

  return (
    <>
      <h1 className="mb-6 text-4xl font-bold lg:text-[40px]">
        Mon panier
        {cart !== null && lines.length > 0 ? (
          <>
            {' '}
            <span className="font-sans text-xl font-medium text-muted">
              ({itemsLabel(cart.itemCount)})
            </span>
          </>
        ) : null}
      </h1>
      {body}
    </>
  );
}
