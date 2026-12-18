'use client';

import { Trash2 } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';

import { Button } from '@/components/ui/button';

interface ConfirmDialogProps {
  open: boolean;
  busy: boolean;
  error: string | null;
  title: string;
  text: string;
  confirmLabel: string;
  onKeep: () => void;
  onConfirm: () => void;
}

/** A confirmation before something is deleted for good. Focus starts on the safe choice. */
export function ConfirmDialog({
  open,
  busy,
  error,
  title,
  text,
  confirmLabel,
  onKeep,
  onConfirm,
}: ConfirmDialogProps) {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const textId = useId();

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
        aria-labelledby={titleId}
        aria-describedby={textId}
        className="relative w-full max-w-md rounded-3xl bg-white p-6 shadow-xl"
      >
        <div className="flex size-12 items-center justify-center rounded-full bg-bad-bg text-bad-ink">
          <Trash2 className="size-6" aria-hidden="true" />
        </div>
        <h2 id={titleId} className="mt-4 text-2xl font-bold">
          {title}
        </h2>
        <p id={textId} className="mt-2 text-muted">
          {text}
        </p>
        {error ? (
          <p role="alert" className="mt-3 text-sm font-semibold text-bad-ink">
            {error}
          </p>
        ) : null}
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={onKeep} disabled={busy}>
            Annuler
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={busy}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
