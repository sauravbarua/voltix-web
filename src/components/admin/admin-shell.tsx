import type { ReactNode } from 'react';

import { AdminSidebar } from '@/components/admin/admin-sidebar';

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-8 sm:px-6 lg:py-12">
      <div className="grid gap-8 lg:grid-cols-[220px_1fr] lg:gap-10">
        <aside className="lg:sticky lg:top-40 lg:self-start">
          <AdminSidebar />
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
