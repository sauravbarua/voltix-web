'use client';

import { CircleX } from 'lucide-react';
import { useEffect, useRef } from 'react';

import { Button } from '@/components/ui/button';

interface CancelOrderDialogProps {
  open: boolean;
  busy: boolean;
  error: string | null;
  onKeep: () => void;
  onConfirm: () => void;
}

export function CancelOrderDialog({
  open,
  busy,
  error,
  onKeep,
  onConfirm,
}: CancelOrderDialogProps) {
  const panel = useRef<HTMLDivElement>(null);

  // Focus starts on the safe choice ("Garder la commande", the first button).
  useEffect(() => {
    if (open) panel.current?.querySelector('button')?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busy) onKeep();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, busy, onKeep]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Fermer"
        disabled={busy}
        onClick={onKeep}
        className="absolute inset-0 bg-ink/60"
      />
      <div
        ref={panel}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="cancel-order-title"
        aria-describedby="cancel-order-text"
        className="relative w-full max-w-md rounded-3xl bg-white p-6 shadow-xl"
      >
        <div className="flex size-12 items-center justify-center rounded-full bg-bad-bg text-bad-ink">
          <CircleX className="size-6" aria-hidden="true" />
        </div>
        <h2 id="cancel-order-title" className="mt-4 text-2xl font-bold">
          Annuler cette commande ?
        </h2>
        <p id="cancel-order-text" className="mt-2 text-muted">
          Le stock réservé sera libéré. Cette action est définitive.
        </p>
        {error ? (
          <p role="alert" className="mt-3 text-sm font-semibold text-bad-ink">
            {error}
          </p>
        ) : null}
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={onKeep} disabled={busy}>
            Garder la commande
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={busy}>
            Annuler la commande
          </Button>
        </div>
      </div>
    </div>
  );
}
