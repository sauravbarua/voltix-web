'use client';

import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';

import { AdminSidebarContent } from '@/components/admin/admin-sidebar';

interface AdminDrawerProps {
  open: boolean;
  onClose: () => void;
}

/** The sidebar as a slide-in menu below `lg`. A full focus trap is planned for Phase 15. */
export function AdminDrawer({ open, onClose }: AdminDrawerProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return undefined;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[65] lg:hidden">
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-ink/60"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Menu d’administration"
        className="absolute inset-y-0 left-0 w-72 max-w-[85%] overflow-y-auto bg-ink shadow-xl"
      >
        <div className="flex justify-end px-2 pt-2">
          <button
            ref={closeRef}
            type="button"
            aria-label="Fermer le menu"
            onClick={onClose}
            className="flex size-11 items-center justify-center rounded-full text-white hover:bg-white/10"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <AdminSidebarContent onNavigate={onClose} />
      </div>
    </div>
  );
}
