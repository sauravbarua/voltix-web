'use client';

import { CircleAlert, Eye, EyeOff, TriangleAlert } from 'lucide-react';
import { useState, type ComponentProps, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

const INPUT =
  'w-full border-[1.5px] bg-white min-h-[52px] rounded-full px-5 text-base placeholder:text-muted focus:border-ink disabled:bg-soft disabled:text-muted read-only:bg-soft';

export function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p
      id={id}
      className="flex items-center gap-1.5 text-sm font-bold text-accent"
      aria-live="polite"
    >
      <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

function describedBy(id: string, hint: ReactNode, error: ReactNode): string | undefined {
  const ids = [hint ? `${id}-hint` : null, error ? `${id}-err` : null].filter(
    (value): value is string => value !== null,
  );
  return ids.length > 0 ? ids.join(' ') : undefined;
}

interface ShellProps {
  id: string;
  label: string;
  required?: boolean | undefined;
  hint?: ReactNode;
  error?: ReactNode;
  children: ReactNode;
}

function FieldShell({ id, label, required, hint, error, children }: ShellProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="flex flex-wrap items-center gap-2 text-sm font-bold">
        {label}
        {required ? (
          <span aria-hidden="true" className="text-accent">
            *
          </span>
        ) : null}
      </label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="text-[13px] text-muted">
          {hint}
        </p>
      ) : null}
      {error ? <FieldError id={`${id}-err`}>{error}</FieldError> : null}
    </div>
  );
}

type InputProps = Omit<ComponentProps<'input'>, 'id' | 'className' | 'type'>;

interface FieldProps extends InputProps {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: ReactNode;
}

export function TextField({
  id,
  label,
  hint,
  error,
  required,
  type = 'text',
  ...input
}: FieldProps & { type?: 'text' | 'email' }) {
  return (
    <FieldShell id={id} label={label} required={required} hint={hint} error={error}>
      <input
        {...input}
        id={id}
        type={type}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={cn(INPUT, error ? 'border-accent' : 'border-ink/30')}
      />
    </FieldShell>
  );
}

export function PasswordField({ id, label, hint, error, required, ...input }: FieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <FieldShell id={id} label={label} required={required} hint={hint} error={error}>
      <div className="relative">
        <input
          {...input}
          id={id}
          type={visible ? 'text' : 'password'}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          className={cn(INPUT, 'pr-14', error ? 'border-accent' : 'border-ink/30')}
        />
        <button
          type="button"
          aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          aria-pressed={visible}
          onClick={() => setVisible((value) => !value)}
          className="absolute right-1.5 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full hover:bg-soft"
        >
          {visible ? (
            <EyeOff className="size-5" aria-hidden="true" />
          ) : (
            <Eye className="size-5" aria-hidden="true" />
          )}
        </button>
      </div>
    </FieldShell>
  );
}

interface FormBannerProps {
  tone?: 'error' | 'warn';
  children: ReactNode;
  action?: ReactNode;
}

export function FormBanner({ tone = 'error', children, action }: FormBannerProps) {
  const Icon = tone === 'warn' ? TriangleAlert : CircleAlert;
  return (
    <div
      role="alert"
      className={cn(
        'flex items-start gap-3 rounded-2xl p-4 text-sm',
        tone === 'warn' ? 'bg-warn-bg text-warn-ink' : 'bg-bad-bg text-bad-ink',
      )}
    >
      <Icon className="size-5 shrink-0" aria-hidden="true" />
      <p className="flex-1 font-bold">{children}</p>
      {action}
    </div>
  );
}
