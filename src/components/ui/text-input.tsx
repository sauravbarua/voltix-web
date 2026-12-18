import { CircleAlert } from 'lucide-react';
import type { HTMLInputTypeAttribute, ReactNode } from 'react';

interface BaseProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | undefined;
  hint?: string | undefined;
  required?: boolean;
  optional?: boolean;
  badge?: ReactNode;
  counter?: boolean;
  maxLength?: number;
  placeholder?: string;
  readOnly?: boolean;
  autoComplete?: string;
}

interface FrameProps {
  id: string;
  label: string;
  required: boolean;
  optional: boolean;
  badge: ReactNode;
  hint: string | undefined;
  error: string | undefined;
  count: string | null;
  children: ReactNode;
}

function Frame({ id, label, required, optional, badge, hint, error, count, children }: FrameProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="flex flex-wrap items-center gap-2 text-sm font-bold">
        {label}
        {required ? (
          <span aria-hidden="true" className="text-accent">
            *
          </span>
        ) : null}
        {optional ? <span className="font-normal text-muted">(facultatif)</span> : null}
        {badge}
      </label>
      {children}
      {count ? (
        <p aria-hidden="true" className="text-xs text-muted">
          {count}
        </p>
      ) : null}
      {hint ? (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p
          id={`${id}-error`}
          aria-live="polite"
          className="flex items-center gap-1.5 text-sm font-bold text-accent"
        >
          <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </div>
  );
}

const describedBy = (
  id: string,
  hint: string | undefined,
  error: string | undefined,
): string | undefined =>
  [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(' ') || undefined;

const CONTROL =
  'w-full border-[1.5px] bg-white text-base placeholder:text-muted focus:border-ink read-only:bg-soft disabled:bg-soft disabled:text-muted';

interface TextInputProps extends BaseProps {
  type?: HTMLInputTypeAttribute;
  inputMode?: 'numeric' | 'tel' | 'text';
}

export function TextInput({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  required = false,
  optional = false,
  badge,
  counter = false,
  maxLength,
  placeholder,
  readOnly = false,
  autoComplete,
  type = 'text',
  inputMode,
}: TextInputProps) {
  return (
    <Frame
      id={id}
      label={label}
      required={required}
      optional={optional}
      badge={badge}
      hint={hint}
      error={error}
      count={counter && maxLength ? `${value.length} / ${maxLength}` : null}
    >
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        readOnly={readOnly}
        required={required}
        inputMode={inputMode}
        autoComplete={autoComplete}
        maxLength={maxLength}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        onChange={(event) => onChange(event.target.value)}
        className={`${CONTROL} min-h-[52px] rounded-full px-5 ${error ? 'border-accent' : 'border-ink/30'}`}
      />
    </Frame>
  );
}

export function TextArea({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  required = false,
  optional = false,
  badge,
  counter = false,
  maxLength,
  placeholder,
  readOnly = false,
  rows = 4,
}: BaseProps & { rows?: number }) {
  return (
    <Frame
      id={id}
      label={label}
      required={required}
      optional={optional}
      badge={badge}
      hint={hint}
      error={error}
      count={counter && maxLength ? `${value.length} / ${maxLength}` : null}
    >
      <textarea
        id={id}
        name={id}
        value={value}
        rows={rows}
        readOnly={readOnly}
        required={required}
        maxLength={maxLength}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        onChange={(event) => onChange(event.target.value)}
        className={`${CONTROL} rounded-2xl px-5 py-3 ${error ? 'border-accent' : 'border-ink/30'}`}
      />
    </Frame>
  );
}
