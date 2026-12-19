'use client';

import { FolderTree, Plus, RefreshCw, TriangleAlert } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { ConfirmDialog } from '@/components/account/confirm-dialog';
import { CategoryDialog, type CategoryTarget } from '@/components/admin/categories/category-dialog';
import { CategoryTree } from '@/components/admin/categories/category-tree';
import { DefinitionsPanel } from '@/components/admin/categories/definitions-panel';
import { EmptyPanel } from '@/components/home/panels';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { checkLogo } from '@/features/admin/brands/form';
import {
  createCategory,
  deleteCategory,
  fetchCategories,
  removeCategoryImage,
  updateCategory,
  uploadCategoryImage,
} from '@/features/admin/categories/api';
import {
  toCreateBody,
  toUpdateBody,
  validateCategory,
  type CategoryErrors,
  type CategoryValues,
} from '@/features/admin/categories/form';
import type { AdminCategory } from '@/features/admin/categories/schemas';
import { buildTree, isLeaf, moveChanges, parentOptions } from '@/features/admin/categories/tree';
import { errorInfo } from '@/features/checkout/errors';
import { ApiError } from '@/lib/api/errors';
import { routes } from '@/lib/routes';

type Load = 'loading' | 'ready' | 'error';
type Dialog = { kind: 'create'; parentId: string | null } | { kind: 'edit'; id: string } | null;

const CATEGORIES_PATH = `${routes.admin}/categories`;
const IMAGE_FAILED = 'Le fichier n’a pas pu être téléversé.';

const upsert = (list: readonly AdminCategory[], saved: AdminCategory): AdminCategory[] =>
  list.some((item) => item.id === saved.id)
    ? list.map((item) => (item.id === saved.id ? saved : item))
    : [...list, saved];

export function AdminCategoriesView() {
  const { replace } = useRouter();
  const [load, setLoad] = useState<Load>('loading');
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [tick, setTick] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [busy, setBusy] = useState(false);
  const [moving, setMoving] = useState(false);
  const [errors, setErrors] = useState<CategoryErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<AdminCategory | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const loginHref = `${routes.login}?next=${encodeURIComponent(CATEGORIES_PATH)}`;
  const tree = buildTree(categories);
  const selected = categories.find((item) => item.id === selectedId) ?? null;
  const editTarget =
    dialog?.kind === 'edit' ? categories.find((item) => item.id === dialog.id) : undefined;

  useEffect(() => {
    const controller = new AbortController();
    fetchCategories(controller.signal)
      .then((items) => {
        if (controller.signal.aborted) return;
        setCategories(items);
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
  }, [tick, replace]);

  function open(next: Exclude<Dialog, null>) {
    setErrors({});
    setFormError(null);
    setDialog(next);
  }

  /** Creates or updates the category. null = it failed and the dialog shows why. */
  async function persist(values: CategoryValues): Promise<AdminCategory | null> {
    try {
      return dialog?.kind === 'edit'
        ? await updateCategory(dialog.id, toUpdateBody(values))
        : await createCategory(toCreateBody(values));
    } catch (error) {
      const info = errorInfo(error);
      const message = error instanceof ApiError ? error.message : '';
      if (info?.status === 401) replace(loginHref);
      else if (info?.status === 409 && message.includes('levels deep')) {
        setErrors({ parentId: 'Les catégories ont 3 niveaux au maximum.' });
      } else if (info?.status === 409 && message.includes('already has products')) {
        setErrors({
          parentId: 'Cette catégorie contient déjà des produits : choisissez-en une autre.',
        });
      } else if (info?.status === 409) {
        setErrors({ name: 'Une catégorie porte déjà ce nom ou ce slug.' });
      } else if (info?.status === 400) setFormError('Corrigez les champs signalés.');
      else if (info?.status === 404) {
        setFormError('Cette catégorie n’existe plus. La liste est actualisée.');
        setTick((value) => value + 1);
      } else setFormError('L’enregistrement a échoué. Réessayez dans un instant.');
      return null;
    }
  }

  async function submit(values: CategoryValues, image: File | null) {
    const found = validateCategory(values);
    const imageProblem = image ? checkLogo(image) : null;
    if (imageProblem) found.image = imageProblem;
    if (Object.keys(found).length > 0) {
      setErrors(found);
      setFormError(null);
      return;
    }

    const wasEditing = dialog?.kind === 'edit';
    setBusy(true);
    setErrors({});
    setFormError(null);
    const saved = await persist(values);
    if (!saved) {
      setBusy(false);
      return;
    }
    setCategories((current) => upsert(current, saved));

    if (image) {
      try {
        const withImage = await uploadCategoryImage(saved.id, image);
        setCategories((current) => upsert(current, withImage));
      } catch (error) {
        setBusy(false);
        if (errorInfo(error)?.status === 401) {
          replace(loginHref);
          return;
        }
        // The category is saved: keep the dialog open so the image can be sent again.
        toast.success('Catégorie enregistrée.');
        setDialog({ kind: 'edit', id: saved.id });
        setErrors({ image: IMAGE_FAILED });
        return;
      }
    }

    setBusy(false);
    toast.success(wasEditing ? 'Catégorie enregistrée.' : 'Catégorie créée.');
    setDialog(null);
  }

  async function dropImage() {
    if (dialog?.kind !== 'edit') return;
    setBusy(true);
    setFormError(null);
    try {
      const updated = await removeCategoryImage(dialog.id);
      setCategories((current) => upsert(current, updated));
      toast.success('Image supprimée.');
    } catch (error) {
      if (errorInfo(error)?.status === 401) replace(loginHref);
      else setFormError('La suppression de l’image a échoué. Réessayez dans un instant.');
    } finally {
      setBusy(false);
    }
  }

  async function move(id: string, direction: 'up' | 'down') {
    const changes = moveChanges(categories, id, direction);
    if (changes.length === 0) return;
    setMoving(true);
    try {
      for (const change of changes) {
        const updated = await updateCategory(change.id, { position: change.position });
        setCategories((current) => upsert(current, updated));
      }
    } catch (error) {
      if (errorInfo(error)?.status === 401) replace(loginHref);
      else {
        toast.error('Le déplacement a échoué. La liste est actualisée.');
        setTick((value) => value + 1);
      }
    } finally {
      setMoving(false);
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    const removedId = toDelete.id;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteCategory(removedId);
      setCategories((current) => current.filter((item) => item.id !== removedId));
      setToDelete(null);
      if (selectedId === removedId) setSelectedId(null);
      toast.success('Catégorie supprimée.');
    } catch (error) {
      const info = errorInfo(error);
      if (info?.status === 401) replace(loginHref);
      else if (info?.status === 409) {
        setDeleteError('Cette catégorie a encore des sous-catégories ou des produits.');
      } else if (info?.status === 404) {
        setToDelete(null);
        setTick((value) => value + 1);
      } else setDeleteError('La suppression a échoué. Réessayez dans un instant.');
    } finally {
      setDeleting(false);
    }
  }

  const dialogTarget: CategoryTarget | null =
    dialog?.kind === 'create'
      ? { kind: 'create', parentId: dialog.parentId }
      : editTarget
        ? { kind: 'edit', category: editTarget }
        : null;

  return (
    <div>
      {load === 'loading' ? (
        <div role="status" aria-label="Chargement des catégories" className="flex flex-col gap-3">
          <Skeleton className="h-12 w-full rounded-2xl" />
          <Skeleton className="h-12 w-full rounded-2xl" />
          <Skeleton className="h-12 w-full rounded-2xl" />
        </div>
      ) : null}

      {load === 'error' ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 rounded-3xl border border-line bg-white px-6 py-12 text-center"
        >
          <div className="flex size-20 items-center justify-center rounded-2xl bg-bad-bg text-bad-ink">
            <TriangleAlert className="size-9" aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-bold">Impossible de charger les catégories</h2>
          <p className="max-w-md text-muted">Réessayez dans un instant.</p>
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

      {load === 'ready' && categories.length === 0 ? (
        <EmptyPanel
          icon={FolderTree}
          title="Aucune catégorie"
          text="Créez une première catégorie pour structurer le catalogue."
        >
          <Button variant="dark" size="sm" onClick={() => open({ kind: 'create', parentId: null })}>
            <Plus className="size-5" aria-hidden="true" />
            Nouvelle catégorie
          </Button>
        </EmptyPanel>
      ) : null}

      {load === 'ready' && categories.length > 0 ? (
        <div className="flex flex-col gap-5">
          {selected ? (
            <DefinitionsPanel category={selected} leaf={isLeaf(categories, selected.id)} />
          ) : (
            <section className="rounded-2xl border border-line bg-white p-5">
              <h2 className="font-display text-xl font-bold">Définitions</h2>
              <p className="mt-2 text-muted">
                Choisissez une catégorie finale dans l’arborescence pour voir et modifier ses
                définitions de caractéristiques.
              </p>
            </section>
          )}

          <section className="rounded-2xl border border-line bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3">
              <h2 className="font-display text-xl font-bold">Catégories</h2>
              <Button
                variant="outline"
                size="sm"
                onClick={() => open({ kind: 'create', parentId: null })}
              >
                <Plus className="size-5" aria-hidden="true" />
                Nouvelle catégorie
              </Button>
            </div>
            <div className="p-3">
              <CategoryTree
                tree={tree}
                selectedId={selectedId}
                busy={moving}
                onSelect={setSelectedId}
                onMove={(id, direction) => {
                  void move(id, direction);
                }}
                onAdd={(parentId) => open({ kind: 'create', parentId })}
                onEdit={(category) => open({ kind: 'edit', id: category.id })}
                onDelete={(category) => {
                  setDeleteError(null);
                  setToDelete(category);
                }}
              />
            </div>
          </section>
        </div>
      ) : null}

      {dialogTarget ? (
        <CategoryDialog
          key={
            dialogTarget.kind === 'edit'
              ? `edit-${dialogTarget.category.id}`
              : `create-${dialogTarget.parentId ?? 'root'}`
          }
          target={dialogTarget}
          parents={parentOptions(tree)}
          busy={busy}
          errors={errors}
          formError={formError}
          onCancel={() => setDialog(null)}
          onSubmit={(values, image) => {
            void submit(values, image);
          }}
          onRemoveImage={() => {
            void dropImage();
          }}
        />
      ) : null}

      <ConfirmDialog
        open={toDelete !== null}
        busy={deleting}
        error={deleteError}
        title="Supprimer cette catégorie ?"
        text="Une catégorie ne peut être supprimée que si elle n’a ni sous-catégorie ni produit."
        confirmLabel="Supprimer"
        onKeep={() => setToDelete(null)}
        onConfirm={() => {
          void confirmDelete();
        }}
      />
    </div>
  );
}
