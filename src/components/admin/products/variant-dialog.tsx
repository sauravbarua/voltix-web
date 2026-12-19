'use client';

import { CircleAlert, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { AdminVariant, AttributeDef } from '@/features/admin/products/schemas';
import {
  emptyVariant,
  readVariant,
  variantValuesOf,
  type VariantBody,
  type VariantValues,
} from '@/features/admin/products/variant-form';
import { routes } from '@/lib/routes';
import { VariantFields } from './variant-fields';

interface VariantDialogProps {
  mode: 'add' | 'edit';
  /** The variant being edited; null when adding. */
  variant: AdminVariant | null;
  axes: readonly AttributeDef[];
  /** True when the product has, or will have, several variants: every axis needs a value. */
  requireAxes: boolean;
  busy: boolean;
  error: string | null;
  onCancel: () => void;
  onSubmit: (body: VariantBody) => void;
}

const OUTLINE =
  'inline-flex min-h-11 items-center rounded-lg border border-line bg-white px-4 text-sm font-semibold hover:bg-soft disabled:opacity-50';
const DARK =
  'inline-flex min-h-11 items-center rounded-lg bg-ink px-4 text-sm font-semibold text-white hover:bg-ink/90 disabled:opacity-50';

export function VariantDialog({
  mode,
  variant,
  axes,
  requireAxes,
  busy,
  error,
  onCancel,
  onSubmit,
}: VariantDialogProps) {
  const [values, setValues] = useState<VariantValues>(() =>
    variant ? variantValuesOf(variant) : emptyVariant(),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const panel = useRef<HTMLDivElement>(null);
  const adding = mode === 'add';

  // Focus goes into the dialog, and back to the button that opened it when it closes.
  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    panel.current?.querySelector<HTMLElement>('input, select')?.focus();
    return () => opener?.focus();
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape' && !busy) onCancel();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [busy, onCancel]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 p-4 sm:items-center"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onCancel();
      }}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="variant-dialog-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <h2 id="variant-dialog-title" className="font-display text-xl font-bold">
            {adding ? 'Ajouter une variante' : 'Modifier la variante'}
          </h2>
          <button
            type="button"
            aria-label="Fermer la fenêtre"
            disabled={busy}
            onClick={onCancel}
            className="flex size-11 items-center justify-center rounded-lg hover:bg-soft"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <form
          noValidate
          onSubmit={(event) => {
            // The portal sits inside the product form in the React tree: keep this submit to ourselves.
            event.preventDefault();
            event.stopPropagation();
            if (busy) return;
            const read = readVariant(values, axes, { requireAxes });
            setErrors(read.errors);
            if (read.body) onSubmit(read.body);
          }}
          className="flex flex-col gap-4 p-5"
        >
          {error !== null || Object.keys(errors).length > 0 ? (
            <p
              role="alert"
              className="flex items-center gap-2 rounded-xl bg-bad-bg px-4 py-3 text-sm font-semibold text-bad-ink"
            >
              <CircleAlert className="size-5 shrink-0" aria-hidden="true" />
              {error ?? 'Corrigez les champs signalés.'}
            </p>
          ) : null}
          <VariantFields
            values={values}
            onChange={setValues}
            axes={axes}
            errors={errors}
            idPrefix="dialog"
            opening={adding}
          />
          {adding ? null : (
            <p className="text-sm text-muted">
              Pour modifier le stock, utilisez la page{' '}
              <Link href={`${routes.admin}/stock`} className="font-bold underline">
                Stock
              </Link>
              .
            </p>
          )}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={onCancel} disabled={busy} className={OUTLINE}>
              Annuler
            </button>
            <button type="submit" disabled={busy} className={DARK}>
              {busy ? 'Enregistrement…' : adding ? 'Ajouter la variante' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
