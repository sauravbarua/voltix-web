import type { Metadata } from 'next';
import { AuthShell } from '@/components/auth/auth-card';
import { GoogleCallbackView } from '@/components/auth/google-callback-view';
import { firstParam } from '@/features/auth/search-params';
import type { RawSearchParams } from '@/features/catalog/listing-query';

export const metadata: Metadata = { title: 'Connexion avec Google', robots: { index: false } };

export default async function GoogleCallbackPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const raw = await searchParams;
  return (
    <AuthShell>
      <GoogleCallbackView
        code={firstParam(raw, 'code')}
        state={firstParam(raw, 'state')}
        error={firstParam(raw, 'error')}
      />
    </AuthShell>
  );
}
