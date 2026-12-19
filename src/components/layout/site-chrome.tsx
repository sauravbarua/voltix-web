'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

import { routes } from '@/lib/routes';

interface SiteChromeProps {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}

/**
 * The public header, footer and main landmark. The admin area has its own shell (sidebar and top
 * bar), so on /admin only the page itself is rendered.
 */
export function SiteChrome({ header, footer, children }: SiteChromeProps) {
  const pathname = usePathname();

  if (pathname === routes.admin || pathname.startsWith(`${routes.admin}/`)) {
    return <>{children}</>;
  }

  return (
    <>
      {header}
      <main id="contenu" tabIndex={-1} className="flex flex-1 flex-col">
        {children}
      </main>
      {footer}
    </>
  );
}
