'use client';

import { useCallback, useState, type ReactNode } from 'react';

import { AdminDrawer } from '@/components/admin/admin-drawer';
import { CrumbSlotContext } from '@/components/admin/admin-breadcrumb';
import { AdminSidebarContent } from '@/components/admin/admin-sidebar';
import { AdminTopbar } from '@/components/admin/admin-topbar';
import { useSession } from '@/features/auth/session';

export function AdminShell({ children }: { children: ReactNode }) {
  const session = useSession();
  const user = session.status === 'user' ? session.user : null;
  const [crumbSlot, setCrumbSlot] = useState<HTMLElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const openMenu = useCallback(() => setMenuOpen(true), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  return (
    <CrumbSlotContext value={crumbSlot}>
      <div className="flex-1 lg:grid lg:grid-cols-[256px_1fr]">
        <aside className="sticky top-0 hidden h-screen overflow-y-auto bg-ink lg:block">
          <AdminSidebarContent />
        </aside>
        <div className="flex min-h-screen min-w-0 flex-col">
          <AdminTopbar
            firstName={user?.firstName}
            lastName={user?.lastName}
            onOpenMenu={openMenu}
            crumbRef={setCrumbSlot}
          />
          <main
            id="contenu"
            tabIndex={-1}
            className="w-full max-w-[1480px] flex-1 px-4 py-6 sm:px-8 lg:py-8"
          >
            {children}
          </main>
        </div>
      </div>
      <AdminDrawer open={menuOpen} onClose={closeMenu} />
    </CrumbSlotContext>
  );
}
