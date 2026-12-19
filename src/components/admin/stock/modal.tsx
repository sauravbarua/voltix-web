'use client';

import { X } from 'lucide-react';
import { useRef, type ReactNode } from 'react';

import { useDialogBehavior } from '@/lib/use-dialog-behavior';

interface ModalProps {
  titleId: string;
  title: string;
  subtitle?: string;
  locked?: boolean;
  wide?: boolean;
  onClose: () => void;
  children: ReactNode;
}

export function Modal({
  titleId,
  title,
  subtitle,
  locked = false,
  wide = false,
  onClose,
  children,
}: ModalProps) {
  const panel = useRef<HTMLDivElement>(null);

  useDialogBehavior(panel, {
    open: true,
    onEscape: () => {
      if (!locked) onClose();
    },
    initialFocus: (element) => element,
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !locked) onClose();
      }}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`max-h-[90vh] w-full overflow-y-auto rounded-lg bg-white p-5 shadow-xl ${wide ? 'max-w-3xl' : 'max-w-md'}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id={titleId} className="text-lg font-bold">
              {title}
            </h2>
            {subtitle ? <p className="mt-1 text-sm text-muted">{subtitle}</p> : null}
          </div>
          <button
            type="button"
            aria-label="Fermer la fenêtre"
            disabled={locked}
            onClick={onClose}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-md hover:bg-soft disabled:opacity-50"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
