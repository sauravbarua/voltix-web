'use client';

import { CircleAlert, Info } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { FieldError, INPUT } from '@/components/admin/form-bits';
import { Button } from '@/components/ui/button';
import {
  EMPTY_ATTRIBUTE,
  MAX_CHOICES,
  MAX_CHOICE_LENGTH,
  SCOPE_LABELS,
  TYPE_LABELS,
  valuesFromAttribute,
  type AttributeErrors,
  type AttributeValues,
} from '@/features/admin/categories/attribute-form';
import type {
  AdminAttribute,
  AttributeScope,
  AttributeType,
} from '@/features/admin/categories/schemas';

interface DefinitionFormProps {
  /** null = a new definition. The parent changes `key` to start a fresh form. */
  attribute: AdminAttribute | null;
  busy: boolean;
  errors: AttributeErrors;
  formError: string | null;
  onSubmit: (values: AttributeValues) => void;
  onCancel: () => void;
}

const TYPES = Object.keys(TYPE_LABELS) as AttributeType[];
const SCOPES = Object.keys(SCOPE_LABELS) as AttributeScope[];

export function DefinitionForm({
  attribute,
  busy,
  errors,
  formError,
  onSubmit,
  onCancel,
}: DefinitionFormProps) {
  const [values, setValues] = useState<AttributeValues>(
    attribute ? valuesFromAttribute(attribute) : EMPTY_ATTRIBUTE,
  );
  const hasErrors = Object.keys(errors).length > 0 || formError !== null;

  function change<K extends keyof AttributeValues>(field: K, value: AttributeValues[K]) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!busy) onSubmit(values);
  }

  return (
    <section className="rounded-2xl border border-line bg-white">
      <div className="flex items-center gap-2 border-b border-line px-5 py-3">
        <h3 className="font-display text-xl font-bold">
          {attribute ? 'Modifier la définition' : 'Ajouter une définition'}
        </h3>
        {hasErrors ? <CircleAlert className="size-5 text-bad-ink" aria-hidden="true" /> : null}
      </div>
      <form noValidate onSubmit={submit} className="flex flex-col gap-4 p-5">
        {hasErrors ? (
          <p role="alert" className="text-sm font-semibold text-bad-ink">
            {formError ?? 'Corrigez les champs signalés.'}
          </p>
        ) : null}
        {attribute ? (
          <p className="flex items-center gap-2 rounded-xl bg-info-bg p-3 text-sm text-info-ink">
            <Info className="size-4 shrink-0" aria-hidden="true" />
            La clé, le type et la portée ne peuvent plus être modifiés.
          </p>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="d-key" className="text-sm font-bold">
              Clé <span aria-hidden="true">*</span>
            </label>
            <input
              id="d-key"
              value={values.key}
              maxLength={40}
              disabled={attribute !== null}
              aria-invalid={errors.key ? true : undefined}
              aria-describedby={errors.key ? 'd-key-err' : 'd-key-help'}
              onChange={(event) => change('key', event.target.value)}
              className={INPUT}
            />
            <p id="d-key-help" className="text-[13px] text-muted">
              Commence par une lettre ; minuscules, chiffres et underscores (_), 40 caractères
              maximum.
            </p>
            <FieldError id="d-key-err" message={errors.key} />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="d-label" className="text-sm font-bold">
              Libellé <span aria-hidden="true">*</span>
            </label>
            <input
              id="d-label"
              value={values.label}
              maxLength={100}
              aria-invalid={errors.label ? true : undefined}
              aria-describedby={errors.label ? 'd-label-err' : undefined}
              onChange={(event) => change('label', event.target.value)}
              className={INPUT}
            />
            <FieldError id="d-label-err" message={errors.label} />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="d-group" className="text-sm font-bold">
              Groupe <span aria-hidden="true">*</span>
            </label>
            <input
              id="d-group"
              value={values.groupLabel}
              maxLength={100}
              placeholder="Écran, Batterie…"
              aria-invalid={errors.groupLabel ? true : undefined}
              aria-describedby={errors.groupLabel ? 'd-group-err' : 'd-group-help'}
              onChange={(event) => change('groupLabel', event.target.value)}
              className={INPUT}
            />
            <p id="d-group-help" className="text-[13px] text-muted">
              Regroupe les caractéristiques sur la fiche et le comparateur.
            </p>
            <FieldError id="d-group-err" message={errors.groupLabel} />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="d-unit" className="text-sm font-bold">
              Unité
            </label>
            <input
              id="d-unit"
              value={values.unit}
              maxLength={20}
              aria-invalid={errors.unit ? true : undefined}
              aria-describedby={errors.unit ? 'd-unit-err' : undefined}
              onChange={(event) => change('unit', event.target.value)}
              className={INPUT}
            />
            <FieldError id="d-unit-err" message={errors.unit} />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="d-type" className="text-sm font-bold">
              Type
            </label>
            <select
              id="d-type"
              value={values.type}
              disabled={attribute !== null}
              onChange={(event) => change('type', event.target.value as AttributeType)}
              className={INPUT}
            >
              {TYPES.map((type) => (
                <option key={type} value={type}>
                  {TYPE_LABELS[type]}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="d-scope" className="text-sm font-bold">
              Portée
            </label>
            <select
              id="d-scope"
              value={values.scope}
              disabled={attribute !== null}
              onChange={(event) => change('scope', event.target.value as AttributeScope)}
              className={INPUT}
            >
              {SCOPES.map((scope) => (
                <option key={scope} value={scope}>
                  {SCOPE_LABELS[scope]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {values.type === 'ENUM' ? (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="d-choices" className="text-sm font-bold">
              Choix possibles
            </label>
            <textarea
              id="d-choices"
              value={values.choices}
              rows={4}
              aria-invalid={errors.choices ? true : undefined}
              aria-describedby={errors.choices ? 'd-choices-err' : 'd-choices-help'}
              onChange={(event) => change('choices', event.target.value)}
              className={`${INPUT} py-2`}
            />
            <p id="d-choices-help" className="text-[13px] text-muted">
              Un choix par ligne, de 1 à {MAX_CHOICES} choix, {MAX_CHOICE_LENGTH} caractères maximum
              chacun.
            </p>
            <FieldError id="d-choices-err" message={errors.choices} />
          </div>
        ) : null}

        <fieldset className="flex flex-wrap gap-x-6">
          <legend className="sr-only">Options</legend>
          <label className="flex min-h-11 items-center gap-2 text-sm font-bold">
            <input
              type="checkbox"
              checked={values.isFilterable}
              onChange={(event) => change('isFilterable', event.target.checked)}
              className="size-5"
            />
            Filtrable
          </label>
          <label className="flex min-h-11 items-center gap-2 text-sm font-bold">
            <input
              type="checkbox"
              checked={values.isComparable}
              onChange={(event) => change('isComparable', event.target.checked)}
              className="size-5"
            />
            Comparable
          </label>
          <label className="flex min-h-11 items-center gap-2 text-sm font-bold">
            <input
              type="checkbox"
              checked={values.isHighlight}
              onChange={(event) => change('isHighlight', event.target.checked)}
              className="size-5"
            />
            Mis en avant
          </label>
        </fieldset>

        <div className="flex max-w-40 flex-col gap-1.5">
          <label htmlFor="d-pos" className="text-sm font-bold">
            Position
          </label>
          <input
            id="d-pos"
            type="number"
            min={0}
            max={10000}
            value={values.position}
            aria-invalid={errors.position ? true : undefined}
            aria-describedby={errors.position ? 'd-pos-err' : undefined}
            onChange={(event) => change('position', event.target.value)}
            className={INPUT}
          />
          <FieldError id="d-pos-err" message={errors.position} />
        </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="ghost" onClick={onCancel} disabled={busy}>
            Annuler
          </Button>
          <Button type="submit" variant="dark" loading={busy}>
            {attribute ? 'Enregistrer la définition' : 'Ajouter la définition'}
          </Button>
        </div>
      </form>
    </section>
  );
}
