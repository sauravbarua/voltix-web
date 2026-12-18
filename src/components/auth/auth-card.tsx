import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Centers a card in the page, like the auth pages of the design. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-[1280px] flex-1 items-start justify-center px-4 py-10 sm:px-6 lg:py-16">
      {children}
    </div>
  );
}

const CARD = 'w-full max-w-[460px] rounded-3xl border border-line bg-white p-6 sm:p-8';

interface AuthCardProps {
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}

export function AuthCard({ title, intro, children }: AuthCardProps) {
  return (
    <div className={CARD}>
      <h1 className="text-3xl font-bold">{title}</h1>
      {intro ? <p className="mt-1 text-muted">{intro}</p> : null}
      {children}
    </div>
  );
}

interface ResultCardProps {
  icon: LucideIcon;
  tone?: 'ok' | 'bad';
  title: string;
  children: ReactNode;
}

/** A centered outcome: an icon, a title, a short text and the actions. */
export function ResultCard({ icon: Icon, tone = 'ok', title, children }: ResultCardProps) {
  return (
    <div className={CARD}>
      <div className="flex flex-col items-center gap-4 text-center">
        <span
          className={cn(
            'flex size-16 items-center justify-center rounded-full',
            tone === 'ok' ? 'bg-ok-bg text-ok-ink' : 'bg-bad-bg text-bad-ink',
          )}
        >
          <Icon className="size-8" aria-hidden="true" />
        </span>
        <h1 className="text-3xl font-bold">{title}</h1>
        {children}
      </div>
    </div>
  );
}

export function OrSeparator() {
  return (
    <div className="my-5 flex items-center gap-3 text-sm text-muted" role="separator">
      <span className="h-px flex-1 bg-line" />
      ou
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}
