'use client';

import { SlidersHorizontal, X } from 'lucide-react';
import Link from 'next/link';
import { useRef, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';

interface FiltersDrawerProps {
  count: number;
  total: number;
  clearHref: string;
  children: ReactNode;
}

/** The filters below 1024 px, in a native modal dialog (focus trap and Escape come with it). */
export function FiltersDrawer({ count, total, clearHref, children }: FiltersDrawerProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = count > 0 ? `Filtres (${count})` : 'Filtres';
  const close = () => dialog.current?.close();

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        className="inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-full border-[1.5px] border-ink px-5 font-bold sm:flex-none lg:hidden"
      >
        <SlidersHorizontal className="size-5" aria-hidden="true" />
        {title}
      </button>
      <dialog
        ref={dialog}
        aria-label="Filtres"
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        className="m-0 ml-auto h-dvh max-h-dvh w-[92%] max-w-md bg-page p-0 text-ink shadow-xl backdrop:bg-ink/60 lg:hidden"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <h2 className="text-xl font-bold">{title}</h2>
            <button
              type="button"
              aria-label="Fermer les filtres"
              onClick={close}
              className="flex size-11 items-center justify-center rounded-full hover:bg-soft"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5">{children}</div>
          <div className="flex gap-3 border-t border-line bg-page p-4">
            <Button asChild variant="ghost" className="flex-1">
              <Link href={clearHref} scroll={false} onClick={close}>
                Tout effacer
              </Link>
            </Button>
            <Button type="button" className="flex-[2]" onClick={close}>
              Voir {total} produit{total > 1 ? 's' : ''}
            </Button>
          </div>
        </div>
      </dialog>
    </>
  );
}
