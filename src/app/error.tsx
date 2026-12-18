'use client';

import { useEffect } from 'react';
import { ErrorView } from '@/components/system/error-view';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return <ErrorView digest={error.digest} onRetry={reset} />;
}
