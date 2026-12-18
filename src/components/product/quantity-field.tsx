'use client';

import { Minus, Plus } from 'lucide-react';

export const MAX_QUANTITY = 10;

interface QuantityFieldProps {
  value: number;
  onChange: (value: number) => void;
  max?: number;
}

export function QuantityField({ value, onChange, max = MAX_QUANTITY }: QuantityFieldProps) {
  const clamp = (next: number) => Math.min(max, Math.max(1, next));
  const stepClass =
    'flex size-11 items-center justify-center rounded-full hover:bg-soft disabled:opacity-40';

  return (
    <div>
      <div
        role="group"
        aria-label="Quantité"
        className="inline-flex h-12 items-center rounded-full border-[1.5px] border-ink/30 bg-white"
      >
        <button
          type="button"
          aria-label="Diminuer la quantité"
          disabled={value <= 1}
          onClick={() => onChange(clamp(value - 1))}
          className={stepClass}
        >
          <Minus className="size-5" aria-hidden="true" />
        </button>
        <input
          type="number"
          inputMode="numeric"
          min={1}
          max={max}
          value={value}
          aria-label="Quantité"
          onChange={(event) => onChange(clamp(Math.trunc(Number(event.target.value)) || 1))}
          className="w-10 bg-transparent text-center font-bold [appearance:textfield]"
        />
        <button
          type="button"
          aria-label="Augmenter la quantité"
          disabled={value >= max}
          onClick={() => onChange(clamp(value + 1))}
          className={stepClass}
        >
          <Plus className="size-5" aria-hidden="true" />
        </button>
      </div>
      <p className="mt-1 text-[13px] text-muted">Maximum {max} par commande.</p>
    </div>
  );
}
