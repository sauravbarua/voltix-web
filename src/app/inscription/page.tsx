import type { Metadata } from 'next';
import { AuthShell } from '@/components/auth/auth-card';
import { SignUpForm } from '@/components/auth/signup-form';

export const metadata: Metadata = { title: 'Créer un compte', robots: { index: false } };

export default function RegisterPage() {
  return (
    <AuthShell>
      <SignUpForm />
    </AuthShell>
  );
}
