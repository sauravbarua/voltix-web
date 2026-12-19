'use client';

import { CircleAlert, Trash2, Upload } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import {
  DESCRIPTION_MAX,
  LOGO_TYPES,
  NAME_MAX,
  SLUG_MAX,
  type BrandErrors,
  type BrandValues,
} from '@/features/admin/brands/form';
import type { AdminBrand } from '@/features/admin/brands/schemas';

const INPUT =
  'min-h-11 w-full rounded-lg border-[1.5px] border-ink/30 bg-white px-3 text-base placeholder:text-muted focus:border-ink focus-visible:outline-none aria-[invalid=true]:border-bad-ink focus:aria-[invalid=true]:border-bad-ink';

function FieldError({ id, message }: { id: string; message: string | undefined }) {
  if (!message) return null;
  return (
    <p id={id} className="flex items-center gap-1.5 text-sm font-semibold text-bad-ink">
      <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}

interface BrandFormProps {
  /** null = a new brand. The parent changes `key` to start a fresh form. */
  brand: AdminBrand | null;
  busy: boolean;
  errors: BrandErrors;
  formError: string | null;
  onSubmit: (values: BrandValues, logo: File | null) => void;
  onCancel: () => void;
  onRemoveLogo: () => void;
}

export function BrandForm({
  brand,
  busy,
  errors,
  formError,
  onSubmit,
  onCancel,
  onRemoveLogo,
}: BrandFormProps) {
  const [values, setValues] = useState<BrandValues>({
    name: brand?.name ?? '',
    slug: brand?.slug ?? '',
    description: brand?.description ?? '',
  });
  const [logo, setLogo] = useState<File | null>(null);
  const hasErrors = Object.keys(errors).length > 0 || formError !== null;

  function change(field: keyof BrandValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!busy) onSubmit(values, logo);
  }

  return (
    <section className="rounded-2xl border border-line bg-white">
      <div className="flex items-center gap-2 border-b border-line px-5 py-3">
        <h2 className="font-display text-xl font-bold">
          {brand ? 'Modifier la marque' : 'Ajouter une marque'}
        </h2>
        {hasErrors ? <CircleAlert className="size-5 text-bad-ink" aria-hidden="true" /> : null}
      </div>
      <form noValidate onSubmit={submit} className="flex flex-col gap-4 p-5">
        {hasErrors ? (
          <p role="alert" className="text-sm font-semibold text-bad-ink">
            {formError ?? 'Corrigez les champs signalés.'}
          </p>
        ) : null}

        <div className="flex flex-col gap-1.5">
          <label htmlFor="b-nom" className="text-sm font-bold">
            Nom de la marque <span aria-hidden="true">*</span>
          </label>
          <input
            id="b-nom"
            value={values.name}
            maxLength={NAME_MAX}
            required
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? 'b-nom-err' : undefined}
            onChange={(event) => change('name', event.target.value)}
            className={INPUT}
          />
          <FieldError id="b-nom-err" message={errors.name} />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="b-slug" className="text-sm font-bold">
            Slug <span className="font-normal text-muted">(facultatif)</span>
          </label>
          <input
            id="b-slug"
            value={values.slug}
            maxLength={SLUG_MAX}
            placeholder="philips"
            aria-invalid={errors.slug ? true : undefined}
            aria-describedby={errors.slug ? 'b-slug-err' : 'b-slug-help'}
            onChange={(event) => change('slug', event.target.value)}
            className={INPUT}
          />
          <p id="b-slug-help" className="text-[13px] text-muted">
            Minuscules, chiffres et tirets.
          </p>
          <FieldError id="b-slug-err" message={errors.slug} />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="b-desc" className="text-sm font-bold">
            Description
          </label>
          <textarea
            id="b-desc"
            value={values.description}
            maxLength={DESCRIPTION_MAX}
            rows={4}
            aria-invalid={errors.description ? true : undefined}
            aria-describedby={errors.description ? 'b-desc-err' : undefined}
            onChange={(event) => change('description', event.target.value)}
            className={`${INPUT} py-2`}
          />
          <p className="text-right text-[13px] text-muted">
            {values.description.length} / {DESCRIPTION_MAX}
          </p>
          <FieldError id="b-desc-err" message={errors.description} />
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-bold">Logo</span>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-ink px-4 text-sm font-bold hover:bg-ink hover:text-page has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2">
              <Upload className="size-4" aria-hidden="true" />
              Téléverser une image
              <input
                type="file"
                accept={LOGO_TYPES.join(',')}
                className="sr-only"
                aria-describedby={errors.logo ? 'b-logo-err' : 'b-logo-help'}
                onChange={(event) => setLogo(event.target.files?.[0] ?? null)}
              />
            </label>
            {logo ? <span className="text-sm text-muted">{logo.name}</span> : null}
            {brand?.logo ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={onRemoveLogo}
              >
                <Trash2 className="size-4" aria-hidden="true" />
                Supprimer le logo
              </Button>
            ) : null}
          </div>
          <p id="b-logo-help" className="text-[13px] text-muted">
            JPG, PNG, WebP ou AVIF, 2 Mo maximum. Le logo est envoyé à l’enregistrement.
          </p>
          <FieldError id="b-logo-err" message={errors.logo} />
        </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="ghost" onClick={onCancel} disabled={busy}>
            Annuler
          </Button>
          <Button type="submit" variant="dark" loading={busy}>
            {brand ? 'Enregistrer la marque' : 'Ajouter la marque'}
          </Button>
        </div>
      </form>
    </section>
  );
}
