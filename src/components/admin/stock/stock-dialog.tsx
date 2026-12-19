'use client';

import { CircleAlert } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useId, useState, type FormEvent } from 'react';
import { INPUT_CLASS } from '@/components/admin/products/field';
import { changeStock } from '@/features/admin/stock/api';
import { stockFailure } from '@/features/admin/stock/errors';
import { ADMIN_STOCK_PATH } from '@/features/admin/stock/paths';
import type { InventoryRow } from '@/features/admin/stock/schemas';
import { readStockChange, type StockErrors } from '@/features/admin/stock/stock-form';
import { routes } from '@/lib/routes';
import { Modal } from './modal';

interface StockDialogProps {
  rows: InventoryRow[];
  initialVariantId: string;
  onClose: () => void;
  onSaved: (stockAvailable: number) => void;
}

function FieldError({ message }: { message: string | undefined }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1 flex items-center gap-1 text-sm text-bad-ink">
      <CircleAlert aria-hidden="true" className="size-4" />
      {message}
    </p>
  );
}

export function StockDialog({ rows, initialVariantId, onClose, onSaved }: StockDialogProps) {
  const router = useRouter();
  const titleId = useId();
  const [variantId, setVariantId] = useState(initialVariantId);
  const [delta, setDelta] = useState('');
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState<StockErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const current = rows.find((row) => row.variantId === variantId);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { body, errors: found } = readStockChange({ delta, reason });
    setErrors(found);
    if (!body) {
      setFormError('Corrigez les champs signalés.');
      return;
    }
    setFormError(null);
    setBusy(true);
    try {
      const result = await changeStock(variantId, body);
      onSaved(result.stockAvailable);
    } catch (error) {
      setBusy(false);
      const failure = stockFailure(error);
      if (failure.kind === 'login') {
        router.replace(`${routes.login}?next=${encodeURIComponent(ADMIN_STOCK_PATH)}`);
        return;
      }
      setFormError(failure.message);
    }
  }

  return (
    <Modal titleId={titleId} title="Ajuster le stock" locked={busy} onClose={onClose}>
      <form noValidate onSubmit={(event) => void submit(event)} className="mt-4 space-y-4">
        {formError ? (
          <p
            role="alert"
            className="flex items-center gap-2 rounded-md bg-bad-bg p-3 text-sm text-bad-ink"
          >
            <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
            {formError}
          </p>
        ) : null}

        <label className="block text-sm font-medium">
          Variante
          <select
            value={variantId}
            disabled={busy}
            onChange={(event) => setVariantId(event.target.value)}
            className={`${INPUT_CLASS} mt-1`}
          >
            {rows.map((row) => (
              <option key={row.variantId} value={row.variantId}>
                {row.sku} · {row.productName}
              </option>
            ))}
          </select>
        </label>
        {current ? (
          <p className="text-sm text-muted">Disponible actuellement : {current.stockAvailable}</p>
        ) : null}

        <div>
          <label className="block text-sm font-medium">
            Variation de quantité *
            <input
              type="number"
              step={1}
              value={delta}
              disabled={busy}
              onChange={(event) => setDelta(event.target.value)}
              aria-invalid={errors.delta ? true : undefined}
              className={`${INPUT_CLASS} mt-1`}
            />
          </label>
          <p className="mt-1 text-sm text-muted">
            Positive pour réceptionner, négative pour retirer du stock.
          </p>
          <FieldError message={errors.delta} />
        </div>

        <div>
          <label className="block text-sm font-medium">
            Motif *
            <textarea
              rows={3}
              value={reason}
              maxLength={200}
              disabled={busy}
              onChange={(event) => setReason(event.target.value)}
              aria-invalid={errors.reason ? true : undefined}
              className={`${INPUT_CLASS} mt-1 h-auto py-2`}
            />
          </label>
          <FieldError message={errors.reason} />
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="inline-flex h-10 items-center rounded-md border border-line px-4 text-sm font-semibold hover:bg-soft disabled:opacity-50"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex h-10 items-center rounded-md bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-dark disabled:opacity-50"
          >
            {busy ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
