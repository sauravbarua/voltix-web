'use client';

import './globals.css';
import { ErrorView } from '@/components/system/error-view';
import { fontDisplay, fontSans } from '@/lib/fonts';
import { cn } from '@/lib/utils';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/** Last resort: replaces the root layout, so it brings its own <html> and styles. */
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  return (
    <html lang="fr" className={cn(fontDisplay.variable, fontSans.variable)}>
      <body className="flex min-h-screen flex-col">
        <main className="flex flex-1 flex-col">
          <ErrorView digest={error.digest} onRetry={reset} />
        </main>
      </body>
    </html>
  );
}
