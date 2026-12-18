import type { ReactNode } from 'react';

export function PageShell({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-[1280px] px-4 py-8 sm:px-6 lg:py-12">{children}</div>;
}
