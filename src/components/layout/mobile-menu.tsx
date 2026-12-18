'use client';

import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import { useRef, type MouseEvent } from 'react';
import { LogoMark } from '@/components/layout/logo-mark';
import type { NavLink } from '@/components/layout/nav-links';
import { routes } from '@/lib/routes';
import { cn } from '@/lib/utils';

interface MobileMenuProps {
  links: readonly NavLink[];
}

/** Left drawer for small screens, built on the native <dialog> (focus trap and Escape for free). */
export function MobileMenu({ links }: MobileMenuProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  function open() {
    dialogRef.current?.showModal();
    document.documentElement.classList.add('overflow-hidden');
  }

  function close() {
    dialogRef.current?.close();
  }

  function onDialogClick(event: MouseEvent<HTMLDialogElement>) {
    const target = event.target;
    // A press on the backdrop targets the dialog itself; a press on a link should also close.
    if (target === event.currentTarget || (target instanceof Element && target.closest('a'))) {
      close();
    }
  }

  return (
    <>
      <button
        type="button"
        className="-ml-2 flex size-11 items-center justify-center rounded-full hover:bg-soft lg:hidden"
        aria-label="Ouvrir le menu"
        aria-haspopup="dialog"
        onClick={open}
      >
        <Menu className="size-6" aria-hidden="true" />
      </button>
      <dialog
        ref={dialogRef}
        aria-label="Menu"
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[88%] max-w-sm bg-white p-0 shadow-xl backdrop:bg-ink/60 open:flex lg:hidden"
        onClick={onDialogClick}
        onClose={() => document.documentElement.classList.remove('overflow-hidden')}
      >
        <div className="flex h-full w-full flex-col">
          <div className="flex items-center justify-between border-b border-line px-4 py-2">
            <p className="flex items-center gap-2 font-display text-xl font-extrabold">
              <LogoMark className="size-7" />
              <span>
                Voltix<span className="text-accent">.</span>
              </span>
            </p>
            <button
              type="button"
              className="flex size-11 items-center justify-center rounded-full hover:bg-soft"
              aria-label="Fermer le menu"
              onClick={close}
            >
              <X className="size-6" aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Menu principal" className="flex-1 overflow-y-auto px-4 py-2">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'flex min-h-12 items-center border-b border-line font-bold',
                  link.highlight && 'text-accent',
                )}
              >
                {link.label}
              </Link>
            ))}
            <Link href={routes.login} className="flex min-h-12 items-center font-bold">
              Se connecter
            </Link>
          </nav>
        </div>
      </dialog>
    </>
  );
}
