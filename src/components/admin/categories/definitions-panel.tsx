'use client';

import { Pencil, RefreshCw, Trash2, TriangleAlert } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { ConfirmDialog } from '@/components/account/confirm-dialog';
import { DefinitionForm } from '@/components/admin/categories/definition-form';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  SCOPE_LABELS,
  TYPE_LABELS,
  sortAttributes,
  toCreateAttributeBody,
  toUpdateAttributeBody,
  validateAttribute,
  type AttributeErrors,
  type AttributeValues,
} from '@/features/admin/categories/attribute-form';
import {
  createAttribute,
  deleteAttribute,
  fetchAttributes,
  updateAttribute,
} from '@/features/admin/categories/api';
import type { AdminAttribute, AdminCategory } from '@/features/admin/categories/schemas';
import { errorInfo } from '@/features/checkout/errors';
import { ApiError } from '@/lib/api/errors';
import { routes } from '@/lib/routes';

type Load = 'loading' | 'ready' | 'error';

const CATEGORIES_PATH = `${routes.admin}/categories`;
const BADGE = 'rounded-full bg-soft px-2 py-0.5 text-[12px] font-bold text-neutral-ink';

function PanelFrame({
  category,
  children,
}: {
  category: AdminCategory;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-line bg-white">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-3">
        <h2 className="font-display text-xl font-bold">Définitions : {category.name}</h2>
        <span className="rounded-full bg-info-bg px-2.5 py-1 text-[13px] font-bold text-info-ink">
          Catégorie finale
        </span>
      </div>
      {children}
    </section>
  );
}

/** Only a category without subcategories has definitions: the API refuses them elsewhere. */
function LeafDefinitions({ category }: { category: AdminCategory }) {
  const { replace } = useRouter();
  const [load, setLoad] = useState<Load>('loading');
  const [attributes, setAttributes] = useState<AdminAttribute[]>([]);
  const [tick, setTick] = useState(0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formVersion, setFormVersion] = useState(0);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<AttributeErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<AdminAttribute | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const loginHref = `${routes.login}?next=${encodeURIComponent(CATEGORIES_PATH)}`;
  const editing = attributes.find((item) => item.id === editingId) ?? null;

  useEffect(() => {
    const controller = new AbortController();
    fetchAttributes(category.id, controller.signal)
      .then((items) => {
        if (controller.signal.aborted) return;
        setAttributes(sortAttributes(items));
        setLoad('ready');
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (errorInfo(error)?.status === 401) {
          replace(`${routes.login}?next=${encodeURIComponent(`${routes.admin}/categories`)}`);
          return;
        }
        setLoad((current) => (current === 'ready' ? current : 'error'));
      });
    return () => controller.abort();
  }, [category.id, tick, replace]);

  function resetForm() {
    setEditingId(null);
    setErrors({});
    setFormError(null);
    setFormVersion((value) => value + 1);
  }

  function upsert(saved: AdminAttribute) {
    setAttributes((current) =>
      sortAttributes(
        current.some((item) => item.id === saved.id)
          ? current.map((item) => (item.id === saved.id ? saved : item))
          : [...current, saved],
      ),
    );
  }

  async function submit(values: AttributeValues) {
    const found = validateAttribute(values, editing !== null);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      setFormError(null);
      return;
    }
    setBusy(true);
    setErrors({});
    setFormError(null);
    try {
      const saved = editing
        ? await updateAttribute(editing.id, toUpdateAttributeBody(values))
        : await createAttribute(category.id, toCreateAttributeBody(values));
      upsert(saved);
      toast.success(editing ? 'Définition enregistrée.' : 'Définition ajoutée.');
      resetForm();
    } catch (error) {
      const info = errorInfo(error);
      const message = error instanceof ApiError ? error.message : '';
      if (info?.status === 401) replace(loginHref);
      else if (info?.status === 409 && editing) {
        setErrors({ choices: 'Une valeur retirée est encore utilisée par des produits.' });
      } else if (info?.status === 409 && message.includes('leaf categories')) {
        setFormError('Les définitions se rattachent aux catégories finales.');
      } else if (info?.status === 409) {
        setErrors({ key: 'Cette clé existe déjà dans cette catégorie.' });
      } else if (info?.status === 400) setFormError('Corrigez les champs signalés.');
      else if (info?.status === 404) {
        setFormError('Cette définition n’existe plus. La liste est actualisée.');
        setTick((value) => value + 1);
      } else setFormError('L’enregistrement a échoué. Réessayez dans un instant.');
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    const removedId = toDelete.id;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteAttribute(removedId);
      setAttributes((current) => current.filter((item) => item.id !== removedId));
      setToDelete(null);
      toast.success('Définition supprimée.');
      if (editingId === removedId) resetForm();
    } catch (error) {
      const info = errorInfo(error);
      if (info?.status === 401) replace(loginHref);
      else if (info?.status === 409) {
        setDeleteError('Des produits utilisent encore cette définition.');
      } else if (info?.status === 404) {
        setToDelete(null);
        setTick((value) => value + 1);
      } else setDeleteError('La suppression a échoué. Réessayez dans un instant.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <PanelFrame category={category}>
        <p className="px-5 pt-4 text-sm text-muted">
          Ces définitions génèrent les champs de caractéristiques des produits et les filtres de la
          catégorie.
        </p>

        {load === 'loading' ? (
          <div
            role="status"
            aria-label="Chargement des définitions"
            className="flex flex-col gap-3 p-5"
          >
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : null}

        {load === 'error' ? (
          <div role="alert" className="flex flex-col items-center gap-4 px-6 py-10 text-center">
            <TriangleAlert className="size-9 text-bad-ink" aria-hidden="true" />
            <p className="text-xl font-bold">Impossible de charger les définitions</p>
            <Button
              variant="dark"
              onClick={() => {
                setLoad('loading');
                setTick((value) => value + 1);
              }}
            >
              <RefreshCw className="size-5" aria-hidden="true" />
              Réessayer
            </Button>
          </div>
        ) : null}

        {load === 'ready' && attributes.length === 0 ? (
          <p className="p-5 text-muted">Aucune définition pour cette catégorie.</p>
        ) : null}

        {load === 'ready' && attributes.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="mt-3 w-full min-w-[900px] text-left text-sm">
              <caption className="sr-only">Définitions de caractéristiques</caption>
              <thead className="border-y border-line bg-page/60">
                <tr>
                  {[
                    'Clé',
                    'Libellé',
                    'Groupe',
                    'Type',
                    'Unité',
                    'Portée',
                    'Options',
                    'Position',
                    'Choix',
                  ].map((name) => (
                    <th
                      key={name}
                      scope="col"
                      className="h-11 whitespace-nowrap px-3 text-[13px] font-bold text-muted"
                    >
                      {name}
                    </th>
                  ))}
                  <th scope="col" className="h-11 px-3 text-right text-[13px] font-bold text-muted">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {attributes.map((attribute) => (
                  <tr key={attribute.id} className="align-top hover:bg-page/60">
                    <th scope="row" className="px-3 py-3 font-mono font-normal">
                      {attribute.key}
                    </th>
                    <td className="px-3 py-3 font-bold">{attribute.label}</td>
                    <td className="px-3 py-3">{attribute.groupLabel}</td>
                    <td className="px-3 py-3">{TYPE_LABELS[attribute.type]}</td>
                    <td className="px-3 py-3">{attribute.unit ?? '—'}</td>
                    <td className="px-3 py-3">{SCOPE_LABELS[attribute.scope]}</td>
                    <td className="px-3 py-3">
                      <span className="flex flex-wrap gap-1">
                        {attribute.isFilterable ? <span className={BADGE}>Filtrable</span> : null}
                        {attribute.isComparable ? <span className={BADGE}>Comparable</span> : null}
                        {attribute.isHighlight ? <span className={BADGE}>Mis en avant</span> : null}
                      </span>
                    </td>
                    <td className="px-3 py-3">{attribute.position}</td>
                    <td className="px-3 py-3 text-muted">
                      {attribute.enumValues ? attribute.enumValues.join(', ') : '—'}
                    </td>
                    <td className="px-2 py-1">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          aria-label={`Modifier la définition ${attribute.label}`}
                          onClick={() => {
                            setErrors({});
                            setFormError(null);
                            setEditingId(attribute.id);
                          }}
                          className="flex size-11 items-center justify-center rounded-lg hover:bg-soft"
                        >
                          <Pencil className="size-5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Supprimer la définition ${attribute.label}`}
                          onClick={() => {
                            setDeleteError(null);
                            setToDelete(attribute);
                          }}
                          className="flex size-11 items-center justify-center rounded-lg text-bad-ink hover:bg-bad-bg"
                        >
                          <Trash2 className="size-5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </PanelFrame>

      {load === 'ready' ? (
        <DefinitionForm
          key={editing ? editing.id : `new-${formVersion}`}
          attribute={editing}
          busy={busy}
          errors={errors}
          formError={formError}
          onSubmit={(values) => {
            void submit(values);
          }}
          onCancel={resetForm}
        />
      ) : null}

      <ConfirmDialog
        open={toDelete !== null}
        busy={deleting}
        error={deleteError}
        title="Supprimer cette définition ?"
        text="Une définition ne peut être supprimée que si aucun produit ne l’utilise."
        confirmLabel="Supprimer"
        onKeep={() => setToDelete(null)}
        onConfirm={() => {
          void confirmDelete();
        }}
      />
    </div>
  );
}

export function DefinitionsPanel({ category, leaf }: { category: AdminCategory; leaf: boolean }) {
  if (!leaf) {
    return (
      <section className="rounded-2xl border border-line bg-white p-5">
        <h2 className="font-display text-xl font-bold">Définitions : {category.name}</h2>
        <p className="mt-2 text-muted">
          Les définitions se rattachent aux catégories finales. Choisissez une catégorie sans
          sous-catégorie.
        </p>
      </section>
    );
  }
  return <LeafDefinitions key={category.id} category={category} />;
}
