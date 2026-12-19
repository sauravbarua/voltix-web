'use client';

import { Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { toast } from 'sonner';
import { addVariant, updateVariant } from '@/features/admin/products/api';
import { variantFailure } from '@/features/admin/products/errors';
import { adminProductPath } from '@/features/admin/products/paths';
import type { AdminProduct, AdminVariant, AttributeDef } from '@/features/admin/products/schemas';
import { toUpdateVariantBody, type VariantBody } from '@/features/admin/products/variant-form';
import { routes } from '@/lib/routes';
import { VariantDialog } from './variant-dialog';
import { VariantsTable } from './variants-table';

type Dialog = { mode: 'add' } | { mode: 'edit'; variant: AdminVariant };

interface VariantsSectionProps {
  product: AdminProduct;
  axes: readonly AttributeDef[];
  /** Called with the whole product the API sends back. */
  onProduct: (product: AdminProduct) => void;
}

export function VariantsSection({ product, axes, onProduct }: VariantsSectionProps) {
  const { replace } = useRouter();
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function open(next: Dialog) {
    setError(null);
    setDialog(next);
  }

  async function save(body: VariantBody) {
    if (dialog === null) return;
    const current = dialog;
    setBusy(true);
    setError(null);
    try {
      const updated =
        current.mode === 'add'
          ? await addVariant(product.id, body)
          : await updateVariant(current.variant.id, toUpdateVariantBody(body));
      onProduct(updated);
      toast.success(current.mode === 'add' ? 'Variante ajoutée.' : 'Variante enregistrée.');
      setDialog(null);
    } catch (failed) {
      const failure = variantFailure(failed);
      if (failure.kind === 'login') {
        replace(`${routes.login}?next=${encodeURIComponent(adminProductPath(product.id))}`);
      } else {
        setError(failure.message);
      }
    } finally {
      setBusy(false);
    }
  }

  // Adding makes the product reach 2 variants, editing needs 2 already: then every axis needs a value.
  const requireAxes =
    dialog?.mode === 'add' ? product.variants.length >= 1 : product.variants.length >= 2;

  return (
    <section className="rounded-2xl border border-line bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3">
        <h2 className="font-display text-xl font-bold">Variantes</h2>
        <button
          type="button"
          onClick={() => open({ mode: 'add' })}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-semibold hover:bg-soft"
        >
          <Plus className="size-4" aria-hidden="true" />
          Ajouter une variante
        </button>
      </div>
      <div className="p-5">
        <VariantsTable
          variants={product.variants}
          axes={axes}
          onEdit={(variant) => open({ mode: 'edit', variant })}
        />
      </div>
      {dialog
        ? createPortal(
            <VariantDialog
              key={dialog.mode === 'add' ? 'add' : dialog.variant.id}
              mode={dialog.mode}
              variant={dialog.mode === 'edit' ? dialog.variant : null}
              axes={axes}
              requireAxes={requireAxes}
              busy={busy}
              error={error}
              onCancel={() => setDialog(null)}
              onSubmit={(body) => {
                void save(body);
              }}
            />,
            document.body,
          )
        : null}
    </section>
  );
}
