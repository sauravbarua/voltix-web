import { PackageOpen, TriangleAlert, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { RetryButton } from '@/components/home/retry-button';

interface EmptyPanelProps {
  icon?: LucideIcon;
  title: string;
  text: string;
  children?: ReactNode;
}

export function EmptyPanel({ icon: Icon = PackageOpen, title, text, children }: EmptyPanelProps) {
  return (
    <div
      role="status"
      className="flex flex-col items-center gap-4 rounded-3xl border border-line bg-white px-6 py-12 text-center"
    >
      <div className="flex size-20 items-center justify-center rounded-2xl bg-tone-1">
        <Icon className="size-9" aria-hidden="true" />
      </div>
      <p className="font-display text-2xl font-bold">{title}</p>
      <p className="max-w-md text-muted">{text}</p>
      {children}
    </div>
  );
}

interface ErrorPanelProps {
  title: string;
  text: string;
}

export function ErrorPanel({ title, text }: ErrorPanelProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-4 rounded-3xl border border-line bg-white px-6 py-12 text-center"
    >
      <div className="flex size-20 items-center justify-center rounded-2xl bg-bad-bg text-bad-ink">
        <TriangleAlert className="size-9" aria-hidden="true" />
      </div>
      <p className="font-display text-2xl font-bold">{title}</p>
      <p className="max-w-md text-muted">{text}</p>
      <RetryButton />
    </div>
  );
}
