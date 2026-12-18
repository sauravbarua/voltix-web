import type { HTMLInputTypeAttribute } from 'react';

interface TextInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | undefined;
  hint?: string | undefined;
  required?: boolean;
  optional?: boolean;
  counter?: boolean;
  type?: HTMLInputTypeAttribute;
  inputMode?: 'numeric' | 'tel' | 'text';
  autoComplete?: string;
  maxLength?: number;
  placeholder?: string;
  readOnly?: boolean;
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
  counter = false,
  type = 'text',
  inputMode,
  autoComplete,
  maxLength,
  placeholder,
  readOnly = false,
}: TextInputProps) {
  const describedBy =
    [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(' ') ||
    undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
        {required ? <span aria-hidden="true"> *</span> : null}
        {optional ? <span className="font-normal text-neutral-ink"> (facultatif)</span> : null}
      </label>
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
        aria-describedby={describedBy}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full rounded-xl border-[1.5px] border-line bg-white px-3.5 text-[15px] text-ink outline-none read-only:bg-soft focus:border-ink aria-[invalid=true]:border-bad-ink"
      />
      {counter && maxLength ? (
        <p aria-hidden="true" className="text-xs text-neutral-ink">
          {value.length} / {maxLength}
        </p>
      ) : null}
      {hint ? (
        <p id={`${id}-hint`} className="text-xs text-neutral-ink">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="text-sm font-medium text-bad-ink">
          {error}
        </p>
      ) : null}
    </div>
  );
}
