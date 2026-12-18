'use client';

import { CircleAlert, CircleCheck } from 'lucide-react';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { AuthCard, ResultCard } from '@/components/auth/auth-card';
import { OtpInput } from '@/components/auth/otp-input';
import { Button } from '@/components/ui/button';
import { FormBanner, PasswordField, TextField } from '@/components/ui/field';
import { resetPassword } from '@/features/auth/api';
import { classifyCode, fieldErrorsFromApi, genericMessage } from '@/features/auth/error-messages';
import {
  validateConfirmation,
  validateEmail,
  validateNewPassword,
  validateOtp,
} from '@/features/auth/validation';
import { routes } from '@/lib/routes';

type Errors = Partial<Record<'email' | 'code' | 'password' | 'confirmation', string>>;

const BAD_CODE = 'Le code est invalide ou expiré.';

export function ResetPasswordForm({ email: initialEmail }: { email?: string | undefined }) {
  const [email, setEmail] = useState(initialEmail ?? '');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  async function submit() {
    const found: Errors = {};
    const emailError = validateEmail(email);
    if (emailError) found.email = emailError;
    const codeError = validateOtp(code);
    if (codeError) found.code = codeError;
    const passwordError = validateNewPassword(password);
    if (passwordError) found.password = passwordError;
    const confirmationError = validateConfirmation(password, confirmation);
    if (confirmationError) found.confirmation = confirmationError;
    setErrors(found);
    setBanner(null);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await resetPassword(email.trim(), code, password);
      setDone(true);
    } catch (error) {
      const failure = classifyCode(error);
      if (failure === 'invalid' || failure === 'expired') {
        setErrors({ code: 'Code invalide ou expiré.' });
        setBanner(BAD_CODE);
      } else if (fieldErrorsFromApi(error).password) {
        setErrors({ password: 'Le mot de passe ne respecte pas les règles.' });
      } else {
        setBanner(genericMessage(error));
      }
    } finally {
      setSubmitting(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!submitting) void submit();
  }

  if (done) {
    return (
      <ResultCard icon={CircleCheck} title="Mot de passe modifié">
        <p className="text-muted">
          Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.
        </p>
        <Button asChild className="w-full">
          <Link href={routes.login}>Se connecter</Link>
        </Button>
      </ResultCard>
    );
  }

  return (
    <AuthCard
      title="Nouveau mot de passe"
      intro="Saisissez le code reçu par e-mail, puis choisissez un nouveau mot de passe."
    >
      <form
        className="mt-6 flex flex-col gap-5"
        noValidate
        aria-busy={submitting}
        onSubmit={onSubmit}
      >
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
          error={errors.email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <fieldset aria-describedby={errors.code ? 'otp-err' : undefined}>
          <legend className="mb-2 text-sm font-bold">Code à 6 chiffres</legend>
          <OtpInput
            value={code}
            onChange={setCode}
            invalid={Boolean(errors.code)}
            readOnly={submitting}
          />
          {errors.code ? (
            <p
              id="otp-err"
              className="mt-2 flex items-center gap-1.5 text-sm font-bold text-accent"
              aria-live="polite"
            >
              <CircleAlert className="size-4" aria-hidden="true" />
              {errors.code}
            </p>
          ) : null}
        </fieldset>
        <PasswordField
          id="pw"
          name="password"
          label="Nouveau mot de passe"
          required
          autoComplete="new-password"
          hint="8 caractères minimum."
          value={password}
          readOnly={submitting}
          error={errors.password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <PasswordField
          id="pw2"
          name="confirmation"
          label="Confirmer le mot de passe"
          required
          autoComplete="new-password"
          value={confirmation}
          readOnly={submitting}
          error={errors.confirmation}
          onChange={(event) => setConfirmation(event.target.value)}
        />
        <Button type="submit" className="w-full" loading={submitting}>
          {submitting ? 'Enregistrement…' : 'Changer le mot de passe'}
        </Button>
      </form>
    </AuthCard>
  );
}
