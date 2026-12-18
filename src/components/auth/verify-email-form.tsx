'use client';

import { CircleAlert, CircleCheck, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { AuthCard, ResultCard } from '@/components/auth/auth-card';
import { OtpInput } from '@/components/auth/otp-input';
import { Button } from '@/components/ui/button';
import { FormBanner, TextField } from '@/components/ui/field';
import { resendVerification, verifyEmail } from '@/features/auth/api';
import { classifyCode, genericMessage, resendMessage } from '@/features/auth/error-messages';
import { useCountdown } from '@/features/auth/use-countdown';
import { validateEmail, validateOtp } from '@/features/auth/validation';
import { routes } from '@/lib/routes';

const RESEND_SECONDS = 60;

type Stage = 'email' | 'code' | 'done' | 'locked';

interface VerifyEmailFormProps {
  email?: string | undefined;
  /** Ask for a new code on arrival (the visitor comes from a sign-in that was refused). */
  autoSend?: boolean;
}

export function VerifyEmailForm({ email: initialEmail, autoSend = false }: VerifyEmailFormProps) {
  const [stage, setStage] = useState<Stage>(initialEmail ? 'code' : 'email');
  const [email, setEmail] = useState(initialEmail ?? '');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ tone: 'error' | 'warn'; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const { remaining, restart } = useCountdown(RESEND_SECONDS);
  const autoSent = useRef(false);

  useEffect(() => {
    if (!autoSend || !initialEmail || autoSent.current) return;
    autoSent.current = true;
    // The cooldown can refuse it when a code was sent a moment ago; that is not worth a message.
    void resendVerification(initialEmail).catch(() => undefined);
  }, [autoSend, initialEmail]);

  async function sendFirstCode() {
    const problem = validateEmail(email);
    setEmailError(problem);
    if (problem) return;
    setSubmitting(true);
    setBanner(null);
    try {
      await resendVerification(email.trim());
      setEmail(email.trim());
      restart();
      setStage('code');
    } catch (error) {
      setBanner({ tone: 'error', text: resendMessage(error) });
    } finally {
      setSubmitting(false);
    }
  }

  async function submitCode() {
    const problem = validateOtp(code);
    setCodeError(problem);
    setBanner(null);
    if (problem) return;
    setSubmitting(true);
    try {
      await verifyEmail(email, code);
      setStage('done');
    } catch (error) {
      const failure = classifyCode(error);
      if (failure === 'locked') setStage('locked');
      else if (failure === 'invalid') setCodeError('Code invalide. Réessayez.');
      else if (failure === 'expired') {
        setCodeError('Code expiré.');
        setBanner({ tone: 'warn', text: 'Ce code a expiré. Demandez-en un nouveau.' });
      } else setBanner({ tone: 'error', text: genericMessage(error) });
    } finally {
      setSubmitting(false);
    }
  }

  async function resend() {
    setResending(true);
    try {
      await resendVerification(email);
      restart();
      setCode('');
      setCodeError(null);
      setBanner(null);
      toast.success('Un nouveau code vient d’être envoyé.');
    } catch (error) {
      toast.error(resendMessage(error));
    } finally {
      setResending(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>, action: () => Promise<void>) {
    event.preventDefault();
    if (!submitting) void action();
  }

  if (stage === 'done') {
    return (
      <ResultCard icon={CircleCheck} title="Adresse e-mail vérifiée">
        <p className="text-muted">
          Votre compte est activé. Vous pouvez maintenant passer commande.
        </p>
        <Button asChild className="w-full">
          <Link href={routes.home}>Continuer</Link>
        </Button>
      </ResultCard>
    );
  }

  if (stage === 'locked') {
    return (
      <ResultCard icon={ShieldAlert} tone="bad" title="Vérification bloquée">
        <p className="text-muted">Trop de tentatives. Réessayez plus tard.</p>
        <Button asChild variant="outline" className="w-full">
          <Link href={routes.login}>Retour à la connexion</Link>
        </Button>
      </ResultCard>
    );
  }

  if (stage === 'email') {
    return (
      <AuthCard
        title="Vérifiez votre e-mail"
        intro="Saisissez votre adresse pour recevoir un code à 6 chiffres."
      >
        <form
          className="mt-6 flex flex-col gap-5"
          noValidate
          onSubmit={(event) => onSubmit(event, sendFirstCode)}
        >
          {banner ? <FormBanner tone={banner.tone}>{banner.text}</FormBanner> : null}
          <TextField
            id="email"
            name="email"
            type="email"
            label="E-mail"
            required
            autoComplete="email"
            value={email}
            error={emailError}
            onChange={(event) => setEmail(event.target.value)}
          />
          <Button type="submit" className="w-full" loading={submitting}>
            Envoyer le code
          </Button>
        </form>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Vérifiez votre e-mail"
      intro={
        <>
          Nous avons envoyé un code à 6 chiffres à <strong className="text-ink">{email}</strong>.
        </>
      }
    >
      <form
        className="mt-6 flex flex-col gap-5"
        noValidate
        aria-busy={submitting}
        onSubmit={(event) => onSubmit(event, submitCode)}
      >
        {banner ? <FormBanner tone={banner.tone}>{banner.text}</FormBanner> : null}
        <fieldset aria-describedby={codeError ? 'otp-err' : undefined}>
          <legend className="mb-2 text-sm font-bold">Code à 6 chiffres</legend>
          <OtpInput
            value={code}
            onChange={setCode}
            invalid={codeError !== null}
            readOnly={submitting}
          />
          {codeError ? (
            <p
              id="otp-err"
              className="mt-2 flex items-center gap-1.5 text-sm font-bold text-accent"
              aria-live="polite"
            >
              <CircleAlert className="size-4" aria-hidden="true" />
              {codeError}
            </p>
          ) : null}
        </fieldset>
        <Button type="submit" className="w-full" loading={submitting}>
          {submitting ? 'Vérification…' : 'Valider'}
        </Button>
      </form>
      <div className="mt-5 flex flex-col items-center gap-1 text-sm">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={remaining > 0 || resending}
          onClick={() => void resend()}
        >
          Renvoyer le code
        </Button>
        {remaining > 0 ? (
          <p className="text-muted">
            Nouveau code disponible dans <span className="font-bold">{remaining}</span> s
          </p>
        ) : null}
      </div>
    </AuthCard>
  );
}
