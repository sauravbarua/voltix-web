import { defLabel } from '@/features/admin/products/spec-form';
import type { AttributeDef } from '@/features/admin/products/schemas';
import { Field, ValueControl } from './field';

interface SpecFieldsProps {
  defs: readonly AttributeDef[];
  inputs: Readonly<Record<string, string>>;
  errors: Readonly<Record<string, string>>;
  onChange: (key: string, value: string) => void;
}

export function SpecFields({ defs, inputs, errors, onChange }: SpecFieldsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {defs.map((def) => (
        <Field key={def.key} id={`spec-${def.key}`} label={defLabel(def)} error={errors[def.key]}>
          {(control) => (
            <ValueControl
              def={def}
              value={inputs[def.key] ?? ''}
              onChange={(value) => onChange(def.key, value)}
              control={control}
            />
          )}
        </Field>
      ))}
    </div>
  );
}
