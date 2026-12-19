'use client';

import { FolderPlus, Pencil, Trash2, Upload } from 'lucide-react';
import { useState } from 'react';

import { ActionDialog } from '@/components/admin/action-dialog';
import { FieldError, INPUT } from '@/components/admin/form-bits';
import { Button } from '@/components/ui/button';
import { LOGO_TYPES } from '@/features/admin/brands/form';
import {
  DESCRIPTION_MAX,
  NAME_MAX,
  type CategoryErrors,
  type CategoryValues,
} from '@/features/admin/categories/form';
import type { AdminCategory } from '@/features/admin/categories/schemas';
import type { ParentOption } from '@/features/admin/categories/tree';

export type CategoryTarget =
  { kind: 'create'; parentId: string | null } | { kind: 'edit'; category: AdminCategory };

interface CategoryDialogProps {
  /** The parent mounts the dialog only while it is open, with a `key` per target. */
  target: CategoryTarget;
  parents: readonly ParentOption[];
  busy: boolean;
  errors: CategoryErrors;
  formError: string | null;
  onCancel: () => void;
  onSubmit: (values: CategoryValues, image: File | null) => void;
  onRemoveImage: () => void;
}

export function CategoryDialog({
  target,
  parents,
  busy,
  errors,
  formError,
  onCancel,
  onSubmit,
  onRemoveImage,
}: CategoryDialogProps) {
  const editing = target.kind === 'edit' ? target.category : null;
  const [values, setValues] = useState<CategoryValues>({
    name: editing?.name ?? '',
    description: editing?.description ?? '',
    isActive: editing?.isActive ?? true,
    parentId: target.kind === 'create' ? (target.parentId ?? '') : '',
  });
  const [image, setImage] = useState<File | null>(null);

  function change<K extends keyof CategoryValues>(field: K, value: CategoryValues[K]) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  return (
    <ActionDialog
      open
      busy={busy}
      error={formError}
      icon={
        editing ? (
          <Pencil className="size-6" aria-hidden="true" />
        ) : (
          <FolderPlus className="size-6" aria-hidden="true" />
        )
      }
      title={editing ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
      text={
        editing
          ? 'Modifiez les informations de la catégorie.'
          : 'Elle apparaîtra dans l’arborescence du catalogue.'
      }
      confirmLabel={editing ? 'Enregistrer' : 'Créer la catégorie'}
      onCancel={onCancel}
      onConfirm={() => onSubmit(values, image)}
    >
      <div className="mt-4 flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="c-nom" className="text-sm font-bold">
            Nom <span aria-hidden="true">*</span>
          </label>
          <input
            id="c-nom"
            value={values.name}
            maxLength={NAME_MAX}
            required
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? 'c-nom-err' : undefined}
            onChange={(event) => change('name', event.target.value)}
            className={INPUT}
          />
          <FieldError id="c-nom-err" message={errors.name} />
        </div>

        {editing ? null : (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="c-parent" className="text-sm font-bold">
              Catégorie parente
            </label>
            <select
              id="c-parent"
              value={values.parentId}
              aria-invalid={errors.parentId ? true : undefined}
              aria-describedby={errors.parentId ? 'c-parent-err' : undefined}
              onChange={(event) => change('parentId', event.target.value)}
              className={INPUT}
            >
              <option value="">Aucune (niveau 1)</option>
              {parents.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
            <FieldError id="c-parent-err" message={errors.parentId} />
          </div>
        )}

        {editing ? (
          <>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="c-desc" className="text-sm font-bold">
                Description
              </label>
              <textarea
                id="c-desc"
                value={values.description}
                maxLength={DESCRIPTION_MAX}
                rows={3}
                aria-invalid={errors.description ? true : undefined}
                aria-describedby={errors.description ? 'c-desc-err' : undefined}
                onChange={(event) => change('description', event.target.value)}
                className={`${INPUT} py-2`}
              />
              <FieldError id="c-desc-err" message={errors.description} />
            </div>
            <label className="flex min-h-11 items-center gap-3 text-sm font-bold">
              <input
                type="checkbox"
                checked={values.isActive}
                onChange={(event) => change('isActive', event.target.checked)}
                className="size-5"
              />
              Active
            </label>
          </>
        ) : null}

        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-ink px-4 text-sm font-bold hover:bg-ink hover:text-page has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2">
              <Upload className="size-4" aria-hidden="true" />
              Téléverser une image
              <input
                type="file"
                accept={LOGO_TYPES.join(',')}
                className="sr-only"
                aria-describedby={errors.image ? 'c-img-err' : 'c-img-help'}
                onChange={(event) => setImage(event.target.files?.[0] ?? null)}
              />
            </label>
            {image ? <span className="text-sm text-muted">{image.name}</span> : null}
            {editing?.image ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={onRemoveImage}
              >
                <Trash2 className="size-4" aria-hidden="true" />
                Supprimer l’image
              </Button>
            ) : null}
          </div>
          <p id="c-img-help" className="text-[13px] text-muted">
            JPG, PNG, WebP ou AVIF · 2 Mo maximum
          </p>
          <FieldError id="c-img-err" message={errors.image} />
        </div>
      </div>
    </ActionDialog>
  );
}
