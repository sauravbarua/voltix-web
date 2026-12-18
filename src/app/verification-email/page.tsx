import type { Metadata } from 'next';
import { AuthShell } from '@/components/auth/auth-card';
import { VerifyEmailForm } from '@/components/auth/verify-email-form';
import { emailParam, firstParam } from '@/features/auth/search-params';
import type { RawSearchParams } from '@/features/catalog/listing-query';

export const metadata: Metadata = { title: 'Vérification de l’e-mail', robots: { index: false } };

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const raw = await searchParams;
  return (
    <AuthShell>
      <VerifyEmailForm email={emailParam(raw)} autoSend={firstParam(raw, 'envoi') === '1'} />
    </AuthShell>
  );
}
