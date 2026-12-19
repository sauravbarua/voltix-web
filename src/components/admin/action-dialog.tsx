'use client';

import { useEffect, useId, useRef, type FormEvent, type ReactNode } from 'react';

import { Button } from '@/components/ui/button';

interface ActionDialogProps {
  open: boolean;
  busy: boolean;
  error: string | null;
  icon: ReactNode;
  title: string;
  text: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
  /** Optional fields, inside the same form. */
  children?: ReactNode;
}

export function ActionDialog({
  open,
  busy,
  error,
  icon,
  title,
  text,
  confirmLabel,
  onCancel,
  onConfirm,
  children,
}: ActionDialogProps) {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const textId = useId();

  useEffect(() => {
    if (open) panel.current?.querySelector<HTMLElement>('input, button')?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busy) onCancel();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, busy, onCancel]);

  if (!open) return null;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!busy) onConfirm();
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Fermer"
        disabled={busy}
        onClick={onCancel}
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
        <form noValidate onSubmit={submit}>
          <div className="flex size-12 items-center justify-center rounded-full bg-info-bg text-info-ink">
            {icon}
          </div>
          <h2 id={titleId} className="mt-4 text-2xl font-bold">
            {title}
          </h2>
          <p id={textId} className="mt-2 text-muted">
            {text}
          </p>
          {children}
          {error ? (
            <p role="alert" className="mt-3 text-sm font-semibold text-bad-ink">
              {error}
            </p>
          ) : null}
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="ghost" onClick={onCancel} disabled={busy}>
              Annuler
            </Button>
            <Button type="submit" variant="dark" loading={busy}>
              {confirmLabel}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
