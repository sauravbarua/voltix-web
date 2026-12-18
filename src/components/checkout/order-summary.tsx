import { CircleX } from 'lucide-react';
import type { ReactNode } from 'react';

import type { Cart, CartLine } from '@/features/cart/schemas';
import { buildImageUrl } from '@/lib/cloudinary';
import { formatEuros } from '@/lib/format';

interface OrderSummaryProps {
  cart: Cart;
  cloudName: string | undefined;
  children: ReactNode;
}

function Thumb({ line, cloudName }: { line: CartLine; cloudName: string | undefined }) {
  const src = cloudName && line.image ? buildImageUrl(cloudName, line.image.publicId, 112) : null;
  return (
    <span className="relative block size-14 shrink-0 rounded-xl bg-soft">
      {src ? (
        <span
          role="img"
          aria-label={line.image?.alt ?? line.productName}
          className="block size-full rounded-xl bg-cover bg-center"
          style={{ backgroundImage: `url(${src})` }}
        />
      ) : null}
      <span
        aria-label={`Quantité ${line.quantity}`}
        className="absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-ink px-1 text-xs font-semibold text-white"
      >
        {line.quantity}
      </span>
    </span>
  );
}

export function OrderSummary({ cart, cloudName, children }: OrderSummaryProps) {
  const { totals } = cart;
  return (
    <aside
      aria-labelledby="co-rec"
      className="flex flex-col gap-5 rounded-2xl border-[1.5px] border-line bg-white p-5 lg:sticky lg:top-24"
    >
      <h2 id="co-rec" className="font-display text-xl font-bold text-ink">
        Votre commande
      </h2>
      <ul className="flex flex-col gap-4">
        {cart.lines.map((line) => (
          <li key={line.id} className="flex items-center gap-3">
            <Thumb line={line} cloudName={cloudName} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">{line.productName}</p>
              <p className="text-xs text-neutral-ink">{line.variantLabel}</p>
              {line.issue === 'UNAVAILABLE' ? (
                <p className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-bad-ink">
                  <CircleX className="size-3.5" aria-hidden="true" />
                  Rupture de stock
                </p>
              ) : null}
            </div>
            <p className="text-sm font-semibold text-ink">{formatEuros(line.lineTotalCents)}</p>
          </li>
        ))}
      </ul>
      <dl className="flex flex-col gap-2 border-t border-line pt-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-neutral-ink">Sous-total</dt>
          <dd className="font-semibold text-ink">{formatEuros(totals.subtotalCents)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-neutral-ink">Livraison</dt>
          <dd className="font-semibold text-ink">
            {totals.shippingCents === 0 ? 'Offerte' : formatEuros(totals.shippingCents)}
          </dd>
        </div>
        <div className="flex justify-between border-t border-line pt-3 text-base">
          <dt className="font-bold text-ink">Total TTC</dt>
          <dd className="font-bold text-ink">{formatEuros(totals.totalCents)}</dd>
        </div>
        <div className="flex justify-between text-xs">
          <dt className="text-neutral-ink">dont TVA (20 %)</dt>
          <dd className="text-neutral-ink">{formatEuros(totals.vatIncludedCents)}</dd>
        </div>
      </dl>
      {children}
    </aside>
  );
}
