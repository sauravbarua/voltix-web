import { CircleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ValueDef } from '@/features/admin/products/spec-form';

export const INPUT_CLASS =
  'min-h-11 w-full rounded-lg border-[1.5px] border-ink/30 bg-white px-3 text-base placeholder:text-muted focus:border-ink aria-[invalid=true]:border-bad-ink read-only:bg-page read-only:text-muted';

export interface ControlProps {
  id: string;
  'aria-invalid': true | undefined;
  'aria-describedby': string | undefined;
}

interface FieldProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string | undefined;
  children: (control: ControlProps) => ReactNode;
}

export function Field({ id, label, required = false, hint, error, children }: FieldProps) {
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-bold">
        {label}
        {required ? <span aria-hidden="true"> *</span> : null}
      </label>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy })}
      {hint && !error ? (
        <p id={`${id}-hint`} className="text-[13px] text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p
          id={`${id}-err`}
          className="flex items-center gap-1.5 text-sm font-semibold text-bad-ink"
        >
          <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </div>
  );
}

interface ValueControlProps {
  def: ValueDef;
  value: string;
  onChange: (value: string) => void;
  control: ControlProps;
}

/** The field that fits the type of a spec or of a variant axis. */
export function ValueControl({ def, value, onChange, control }: ValueControlProps) {
  if (def.type === 'ENUM') {
    return (
      <select
        {...control}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={INPUT_CLASS}
      >
        <option value="">Non renseigné</option>
        {(def.enumValues ?? []).map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    );
  }
  if (def.type === 'BOOLEAN') {
    return (
      <select
        {...control}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={INPUT_CLASS}
      >
        <option value="">Non renseigné</option>
        <option value="true">Oui</option>
        <option value="false">Non</option>
      </select>
    );
  }
  return (
    <input
      {...control}
      value={value}
      inputMode={def.type === 'NUMBER' ? 'decimal' : undefined}
      onChange={(event) => onChange(event.target.value)}
      className={INPUT_CLASS}
    />
  );
}
