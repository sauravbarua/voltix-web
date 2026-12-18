'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { AuthCard, OrSeparator } from '@/components/auth/auth-card';
import { GoogleButton } from '@/components/auth/google-button';
import { Button } from '@/components/ui/button';
import { FormBanner, PasswordField, TextField } from '@/components/ui/field';
import { login } from '@/features/auth/api';
import { classifyLogin, type LoginFailure } from '@/features/auth/error-messages';
import { setSessionUser, useSession } from '@/features/auth/session';
import { validateEmail, validateLoginPassword } from '@/features/auth/validation';
import { routes } from '@/lib/routes';

type Errors = Partial<Record<'email' | 'password', string>>;

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const session = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState<LoginFailure | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Signed in (just now, or before opening this page): leave the form.
  useEffect(() => {
    if (session.status === 'user') router.replace(next);
  }, [session.status, next, router]);

  async function submit() {
    const found: Errors = {};
    const emailError = validateEmail(email);
    if (emailError) found.email = emailError;
    const passwordError = validateLoginPassword(password);
    if (passwordError) found.password = passwordError;
    setErrors(found);
    setFailure(null);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      const { user } = await login(email.trim(), password);
      setSessionUser(user);
    } catch (error) {
      setFailure(classifyLogin(error));
      setSubmitting(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!submitting) void submit();
  }

  const verifyHref = `${routes.verifyEmail}?email=${encodeURIComponent(email.trim())}&envoi=1`;

  return (
    <AuthCard title="Connexion" intro="Heureux de vous revoir.">
      <div className="mt-6 flex flex-col gap-4">
        {failure ? (
          <FormBanner
            tone={failure.kind === 'unverified' ? 'warn' : 'error'}
            action={
              failure.kind === 'unverified' ? (
                <Button asChild variant="outline" size="sm">
                  <Link href={verifyHref}>Vérifier</Link>
                </Button>
              ) : undefined
            }
          >
            {failure.message}
          </FormBanner>
        ) : null}
        <form className="flex flex-col gap-5" noValidate onSubmit={onSubmit}>
          <TextField
            id="email"
            name="email"
            type="email"
            label="E-mail"
            required
            autoComplete="email"
            value={email}
            readOnly={submitting}
            error={errors.email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <PasswordField
            id="password"
            name="password"
            label="Mot de passe"
            required
            autoComplete="current-password"
            value={password}
            readOnly={submitting}
            error={errors.password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <div className="-mt-2 flex justify-end">
            <Link
              href={routes.forgotPassword}
              className="inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4 hover:text-accent"
            >
              Mot de passe oublié ?
            </Link>
          </div>
          <Button type="submit" className="w-full" loading={submitting}>
            {submitting ? 'Connexion en cours…' : 'Se connecter'}
          </Button>
        </form>
      </div>
      <OrSeparator />
      <GoogleButton />
      <p className="mt-6 text-center text-sm">
        Pas encore de compte ?{' '}
        <Link
          href={routes.register}
          className="font-bold underline underline-offset-4 hover:text-accent"
        >
          Créer un compte
        </Link>
      </p>
    </AuthCard>
  );
}
