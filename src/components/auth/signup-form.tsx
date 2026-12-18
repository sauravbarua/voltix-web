'use client';

import { MailCheck } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { AuthCard, OrSeparator, ResultCard } from '@/components/auth/auth-card';
import { GoogleButton } from '@/components/auth/google-button';
import { PasswordRules } from '@/components/auth/password-rules';
import { Button } from '@/components/ui/button';
import { FieldError, FormBanner, PasswordField, TextField } from '@/components/ui/field';
import { signUp } from '@/features/auth/api';
import { fieldErrorsFromApi, genericMessage } from '@/features/auth/error-messages';
import { validateSignUp, type FieldErrors, type SignUpValues } from '@/features/auth/validation';
import { routes } from '@/lib/routes';

const FORM_ERRORS = 'Le formulaire contient des erreurs. Corrigez les champs signalés.';
const REDIRECT_DELAY_MS = 3000;

export function SignUpForm() {
  const router = useRouter();
  const [values, setValues] = useState<SignUpValues>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  });
  const [accepted, setAccepted] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [createdEmail, setCreatedEmail] = useState<string | null>(null);

  const verifyHref = createdEmail
    ? `${routes.verifyEmail}?email=${encodeURIComponent(createdEmail)}`
    : null;

  useEffect(() => {
    if (!verifyHref) return undefined;
    const timer = window.setTimeout(() => router.push(verifyHref), REDIRECT_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [verifyHref, router]);

  const bind = (field: keyof SignUpValues) => ({
    value: values[field],
    readOnly: submitting,
    onChange: (event: ChangeEvent<HTMLInputElement>) =>
      setValues((current) => ({ ...current, [field]: event.target.value })),
  });

  async function submit() {
    const found = validateSignUp(values, accepted);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setBanner(FORM_ERRORS);
      return;
    }
    setBanner(null);
    setSubmitting(true);
    const email = values.email.trim();
    try {
      await signUp({
        email,
        password: values.password,
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
      });
      setCreatedEmail(email.toLowerCase());
    } catch (error) {
      const fromApi = fieldErrorsFromApi(error);
      if (Object.keys(fromApi).length > 0) {
        setErrors(fromApi);
        setBanner(FORM_ERRORS);
      } else {
        setBanner(genericMessage(error));
      }
      setSubmitting(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!submitting) void submit();
  }

  if (createdEmail && verifyHref) {
    return (
      <ResultCard icon={MailCheck} title="Compte créé">
        <p className="text-muted">
          Nous venons d’envoyer un code à 6 chiffres à{' '}
          <strong className="text-ink">{createdEmail}</strong>. Vous allez être redirigé vers la
          vérification.
        </p>
        <Button asChild className="w-full">
          <Link href={verifyHref}>Saisir le code</Link>
        </Button>
      </ResultCard>
    );
  }

  return (
    <AuthCard title="Créer un compte" intro="Suivez vos commandes et gérez vos adresses.">
      <div className="mt-6">
        <GoogleButton acceptsTerms={accepted} disabled={!accepted} />
        {accepted ? null : (
          <p className="mt-2 text-[13px] text-muted">
            Cochez la case des conditions pour continuer avec Google.
          </p>
        )}
        <OrSeparator />
        <form className="flex flex-col gap-5" noValidate onSubmit={onSubmit}>
          {banner ? <FormBanner>{banner}</FormBanner> : null}
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              id="prenom"
              name="firstName"
              label="Prénom"
              required
              autoComplete="given-name"
              error={errors.firstName}
              {...bind('firstName')}
            />
            <TextField
              id="nom"
              name="lastName"
              label="Nom"
              required
              autoComplete="family-name"
              error={errors.lastName}
              {...bind('lastName')}
            />
          </div>
          <TextField
            id="email"
            name="email"
            type="email"
            label="E-mail"
            required
            autoComplete="email"
            error={errors.email}
            {...bind('email')}
          />
          <div className="flex flex-col gap-3">
            <PasswordField
              id="password"
              name="password"
              label="Mot de passe"
              required
              autoComplete="new-password"
              error={errors.password}
              {...bind('password')}
            />
            <PasswordRules password={values.password} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm">
              <input
                id="cgv"
                name="cgv"
                type="checkbox"
                className="mt-0.5 size-5 shrink-0 accent-accent"
                checked={accepted}
                aria-invalid={errors.acceptsTerms ? true : undefined}
                aria-describedby={errors.acceptsTerms ? 'cgv-err' : undefined}
                onChange={(event) => setAccepted(event.target.checked)}
              />
              <span>
                J’accepte les{' '}
                <Link href={routes.terms} className="font-bold underline underline-offset-4">
                  conditions générales de vente
                </Link>{' '}
                et la{' '}
                <Link href={routes.privacy} className="font-bold underline underline-offset-4">
                  politique de confidentialité
                </Link>
                .
              </span>
            </label>
            {errors.acceptsTerms ? (
              <FieldError id="cgv-err">{errors.acceptsTerms}</FieldError>
            ) : null}
          </div>
          <Button type="submit" className="w-full" loading={submitting}>
            {submitting ? 'Création du compte…' : 'Créer mon compte'}
          </Button>
        </form>
      </div>
      <p className="mt-6 text-center text-sm">
        Déjà un compte ?{' '}
        <Link
          href={routes.login}
          className="font-bold underline underline-offset-4 hover:text-accent"
        >
          Se connecter
        </Link>
      </p>
    </AuthCard>
  );
}
