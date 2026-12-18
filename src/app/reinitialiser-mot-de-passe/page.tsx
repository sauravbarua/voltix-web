import type { Metadata } from 'next';
import { AuthShell } from '@/components/auth/auth-card';
import { ResetPasswordForm } from '@/components/auth/reset-password-form';
import { emailParam } from '@/features/auth/search-params';
import type { RawSearchParams } from '@/features/catalog/listing-query';

export const metadata: Metadata = { title: 'Nouveau mot de passe', robots: { index: false } };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const raw = await searchParams;
  return (
    <AuthShell>
      <ResetPasswordForm email={emailParam(raw)} />
    </AuthShell>
  );
}
