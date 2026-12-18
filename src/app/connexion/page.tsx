import type { Metadata } from 'next';
import { AuthShell } from '@/components/auth/auth-card';
import { LoginForm } from '@/components/auth/login-form';
import { firstParam } from '@/features/auth/search-params';
import { safeNextPath } from '@/features/auth/redirect';
import type { RawSearchParams } from '@/features/catalog/listing-query';

export const metadata: Metadata = { title: 'Connexion', robots: { index: false } };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const raw = await searchParams;
  return (
    <AuthShell>
      <LoginForm next={safeNextPath(firstParam(raw, 'next'))} />
    </AuthShell>
  );
}
