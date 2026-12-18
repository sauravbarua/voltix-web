'use client';

import { CircleAlert, CircleCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { TextInput } from '@/components/ui/text-input';
import { updateProfile } from '@/features/account/api';
import {
  PROFILE_MESSAGES,
  detailPaths,
  profileValuesFrom,
  toProfilePatch,
  validateProfile,
  type ProfileErrors,
  type ProfileField,
  type ProfileValues,
} from '@/features/account/validation';
import { ensureSession, setSessionUser, useSession } from '@/features/auth/session';
import type { AuthUser } from '@/features/auth/schemas';
import { errorInfo } from '@/features/checkout/errors';
import { routes } from '@/lib/routes';

import { AccountBreadcrumb } from './account-breadcrumb';

const FIELDS: readonly ProfileField[] = ['firstName', 'lastName', 'phone'];
const LOGIN_HREF = `${routes.login}?next=${encodeURIComponent(routes.account)}`;

interface Notice {
  tone: 'ok' | 'error';
  text: string;
}

function ProfileFormBody({ user }: { user: AuthUser }) {
  const { replace } = useRouter();
  const [values, setValues] = useState<ProfileValues>(() => profileValuesFrom(user));
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [notice, setNotice] = useState<Notice | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const set = (field: ProfileField) => (value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setNotice(null);
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    const found = validateProfile(values);
    const invalid = FIELDS.filter((field) => found[field]);
    setErrors(found);
    if (invalid.length > 0) {
      setNotice({ tone: 'error', text: 'Le formulaire contient des erreurs.' });
      document.getElementById(`profile-${invalid[0]}`)?.focus();
      return;
    }
    setNotice(null);
    setSubmitting(true);
    try {
      const { user: saved } = await updateProfile(toProfilePatch(values));
      setSessionUser(saved);
      setValues(profileValuesFrom(saved));
      setNotice({ tone: 'ok', text: 'Vos informations ont été enregistrées.' });
    } catch (error) {
      const info = errorInfo(error);
      if (info?.status === 401) {
        replace(LOGIN_HREF);
        return;
      }
      if (info?.code === 'VALIDATION_ERROR') {
        const serverErrors: ProfileErrors = {};
        for (const path of detailPaths(info.details)) {
          if ((FIELDS as readonly string[]).includes(path)) {
            serverErrors[path as ProfileField] = PROFILE_MESSAGES[path as ProfileField];
          }
        }
        setErrors(serverErrors);
        setNotice({ tone: 'error', text: 'Le formulaire contient des erreurs.' });
      } else {
        setNotice({ tone: 'error', text: 'L’enregistrement a échoué. Réessayez dans un instant.' });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      noValidate
      aria-busy={submitting}
      onSubmit={(event) => void handleSubmit(event)}
      className="flex max-w-xl flex-col gap-5 rounded-3xl border border-line bg-white p-6"
    >
      {notice ? (
        <div
          role="alert"
          className={`flex items-start gap-3 rounded-2xl p-4 text-sm ${
            notice.tone === 'ok' ? 'bg-ok-bg text-ok-ink' : 'bg-bad-bg text-bad-ink'
          }`}
        >
          {notice.tone === 'ok' ? (
            <CircleCheck className="size-5 shrink-0" aria-hidden="true" />
          ) : (
            <CircleAlert className="size-5 shrink-0" aria-hidden="true" />
          )}
          <p className="flex-1 font-bold">{notice.text}</p>
        </div>
      ) : null}
      <div className="grid gap-5 sm:grid-cols-2">
        <TextInput
          id="profile-firstName"
          label="Prénom"
          required
          autoComplete="given-name"
          readOnly={submitting}
          value={values.firstName}
          onChange={set('firstName')}
          error={errors.firstName}
        />
        <TextInput
          id="profile-lastName"
          label="Nom"
          required
          autoComplete="family-name"
          readOnly={submitting}
          value={values.lastName}
          onChange={set('lastName')}
          error={errors.lastName}
        />
      </div>
      <TextInput
        id="profile-email"
        label="E-mail"
        type="email"
        readOnly
        value={user.email}
        onChange={() => undefined}
        hint="L’adresse e-mail ne peut pas être modifiée."
        badge={
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ok-bg px-2.5 py-1 text-[13px] font-bold text-ok-ink">
            <span className="size-2 rounded-full bg-ok-dot" aria-hidden="true" />
            Vérifié
          </span>
        }
      />
      <TextInput
        id="profile-phone"
        label="Téléphone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        readOnly={submitting}
        value={values.phone}
        onChange={set('phone')}
        error={errors.phone}
      />
      <div>
        <Button type="submit" variant="dark" loading={submitting}>
          {submitting ? 'Enregistrement…' : 'Enregistrer'}
        </Button>
      </div>
    </form>
  );
}

export function ProfileForm() {
  const { replace } = useRouter();
  const session = useSession();

  useEffect(() => {
    ensureSession();
  }, []);

  useEffect(() => {
    if (session.status === 'out') replace(LOGIN_HREF);
  }, [session.status, replace]);

  return (
    <div>
      <AccountBreadcrumb current="Profil" />
      <h1 className="mb-5 text-3xl font-bold lg:text-4xl">Mon profil</h1>
      {session.status === 'user' ? (
        <ProfileFormBody user={session.user} />
      ) : (
        <div
          role="status"
          aria-label="Chargement du profil"
          className="flex max-w-xl flex-col gap-5 rounded-3xl border border-line bg-white p-6"
        >
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-32 rounded-full" />
        </div>
      )}
    </div>
  );
}
