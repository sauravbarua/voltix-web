'use client';

import { CircleX, Minus, Plus, Trash2, TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { CartThumb } from '@/components/cart/cart-thumb';
import type { CartLine } from '@/features/cart/schemas';
import { lineMaxQuantity, productHref } from '@/features/cart/totals';
import { formatEuros } from '@/lib/format';
import { cn } from '@/lib/utils';

const STEP =
  'flex size-11 items-center justify-center rounded-full hover:bg-soft disabled:opacity-40';

function LineQuantity({
  line,
  disabled,
  onChange,
}: {
  line: CartLine;
  disabled: boolean;
  onChange: (quantity: number) => void;
}) {
  const max = lineMaxQuantity(line);
  const [draft, setDraft] = useState(String(line.quantity));

  function commit() {
    const parsed = Math.trunc(Number(draft));
    const next = Number.isFinite(parsed) && parsed >= 1 ? Math.min(max, parsed) : line.quantity;
    setDraft(String(next));
    if (next !== line.quantity) onChange(next);
  }

  return (
    <div
      role="group"
      aria-label="Quantité"
      className="inline-flex h-11 items-center rounded-full border-[1.5px] border-ink/30 bg-white"
    >
      <button
        type="button"
        className={STEP}
        aria-label={`Diminuer la quantité de ${line.productName}`}
        disabled={disabled || line.quantity <= 1}
        onClick={() => onChange(Math.max(1, Math.min(line.quantity - 1, max)))}
      >
        <Minus className="size-4" aria-hidden="true" />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={max}
        value={draft}
        disabled={disabled}
        aria-label={`Quantité de ${line.productName}`}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            commit();
          }
        }}
        className="w-9 bg-transparent text-center font-bold [appearance:textfield]"
      />
      <button
        type="button"
        className={STEP}
        aria-label={`Augmenter la quantité de ${line.productName}`}
        disabled={disabled || line.quantity >= max}
        onClick={() => onChange(line.quantity + 1)}
      >
        <Plus className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}

function Problem({ tone, children }: { tone: 'warn' | 'bad'; children: string }) {
  const Icon = tone === 'bad' ? CircleX : TriangleAlert;
  return (
    <p
      role="alert"
      className={cn(
        'mt-2 flex items-start gap-2 rounded-xl px-3 py-2 text-sm font-bold',
        tone === 'bad' ? 'bg-bad-bg text-bad-ink' : 'bg-warn-bg text-warn-ink',
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

interface CartLineRowProps {
  line: CartLine;
  cloudName: string | undefined;
  disabled: boolean;
  onQuantity: (line: CartLine, quantity: number) => void;
  onRemove: (line: CartLine) => void;
}

export function CartLineRow({ line, cloudName, disabled, onQuantity, onRemove }: CartLineRowProps) {
  const unavailable = line.issue === 'UNAVAILABLE';
  const exceeds = line.issue === 'QUANTITY_EXCEEDS_STOCK';
  const available = line.availableQuantity ?? 0;
  const href = productHref(line.productSlug);

  return (
    <li className={cn('flex gap-4 py-5', unavailable && 'opacity-90')}>
      <Link
        href={href}
        className={cn(
          'block w-20 shrink-0 self-start overflow-hidden rounded-xl sm:w-28',
          unavailable && 'grayscale',
        )}
      >
        <CartThumb image={line.image} cloudName={cloudName} width={224} label={line.productName} />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-sans text-base font-bold leading-snug tracking-normal">
              <Link href={href} className="hover:text-accent">
                {line.productName}
              </Link>
            </h3>
            {line.variantLabel !== '' ? (
              <p className="text-sm text-muted">{line.variantLabel}</p>
            ) : null}
            <p className="text-[13px] text-muted">Réf. {line.sku}</p>
          </div>
          <p
            className={cn(
              'whitespace-nowrap text-right font-bold',
              unavailable && 'text-muted line-through',
            )}
          >
            {formatEuros(unavailable ? line.unitPriceCents : line.lineTotalCents)}
          </p>
        </div>
        {unavailable ? (
          <Problem tone="bad">
            Indisponible : ce produit n’est plus en stock. Il ne sera pas commandé.
          </Problem>
        ) : null}
        {exceeds ? (
          <Problem tone="warn">
            {`Quantité supérieure au stock : ${available} disponible${available > 1 ? 's' : ''}. Ajustez la quantité pour continuer.`}
          </Problem>
        ) : null}
        {line.priceChanged && !unavailable ? (
          <Problem tone="warn">Prix modifié depuis votre dernière visite.</Problem>
        ) : null}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex flex-wrap items-center gap-3">
            {unavailable ? null : (
              <LineQuantity
                key={line.quantity}
                line={line}
                disabled={disabled}
                onChange={(quantity) => onQuantity(line, quantity)}
              />
            )}
            <span className="text-sm text-muted">{formatEuros(line.unitPriceCents)} l’unité</span>
          </div>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onRemove(line)}
            className="inline-flex min-h-11 items-center gap-1.5 px-2 text-sm font-bold underline underline-offset-4 hover:text-accent disabled:opacity-40"
            aria-label={`Retirer ${line.productName} du panier`}
          >
            <Trash2 className="size-4" aria-hidden="true" />
            Supprimer
          </button>
        </div>
      </div>
    </li>
  );
}
