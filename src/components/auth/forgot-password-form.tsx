'use client';

import { MailCheck } from 'lucide-react';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { AuthCard, ResultCard } from '@/components/auth/auth-card';
import { Button } from '@/components/ui/button';
import { FormBanner, TextField } from '@/components/ui/field';
import { requestPasswordReset } from '@/features/auth/api';
import { resendMessage } from '@/features/auth/error-messages';
import { validateEmail } from '@/features/auth/validation';
import { routes } from '@/lib/routes';

export function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit() {
    const problem = validateEmail(email);
    setError(problem);
    setBanner(null);
    if (problem) return;
    setSubmitting(true);
    try {
      await requestPasswordReset(email.trim());
      setSent(true);
    } catch (failure) {
      setBanner(resendMessage(failure));
    } finally {
      setSubmitting(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!submitting) void submit();
  }

  if (sent) {
    return (
      <ResultCard icon={MailCheck} title="Vérifiez votre boîte mail">
        <p className="text-muted">
          Si un compte existe pour cette adresse, un code à 6 chiffres vient d’être envoyé.
        </p>
        <Button asChild className="w-full">
          <Link href={`${routes.resetPassword}?email=${encodeURIComponent(email.trim())}`}>
            Saisir le code
          </Link>
        </Button>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4"
        >
          Renvoyer le code
        </button>
      </ResultCard>
    );
  }

  return (
    <AuthCard
      title="Mot de passe oublié"
      intro="Saisissez votre e-mail, nous vous enverrons un code pour choisir un nouveau mot de passe."
    >
      <form className="mt-6 flex flex-col gap-5" noValidate onSubmit={onSubmit}>
        {banner ? <FormBanner>{banner}</FormBanner> : null}
        <TextField
          id="email"
          name="email"
          type="email"
          label="E-mail"
          required
          autoComplete="email"
          value={email}
          readOnly={submitting}
          error={error}
          onChange={(event) => setEmail(event.target.value)}
        />
        <Button type="submit" className="w-full" loading={submitting}>
          {submitting ? 'Envoi en cours…' : 'Envoyer le code'}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm">
        <Link
          href={routes.login}
          className="font-bold underline underline-offset-4 hover:text-accent"
        >
          Retour à la connexion
        </Link>
      </p>
    </AuthCard>
  );
}
