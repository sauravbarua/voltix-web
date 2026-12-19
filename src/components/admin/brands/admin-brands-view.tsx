'use client';

import { Pencil, RefreshCw, Search, Tag, Trash2, TriangleAlert } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { ConfirmDialog } from '@/components/account/confirm-dialog';
import { OrderImage } from '@/components/account/order-image';
import { BrandForm } from '@/components/admin/brands/brand-form';
import { EmptyPanel } from '@/components/home/panels';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  createBrand,
  deleteBrand,
  fetchBrands,
  removeLogo,
  updateBrand,
  uploadLogo,
} from '@/features/admin/brands/api';
import { filterBrands, upsertBrand } from '@/features/admin/brands/filter';
import {
  checkLogo,
  toCreateBody,
  toUpdateBody,
  validateBrand,
  type BrandErrors,
  type BrandValues,
} from '@/features/admin/brands/form';
import type { AdminBrand } from '@/features/admin/brands/schemas';
import { errorInfo } from '@/features/checkout/errors';
import { routes } from '@/lib/routes';

type Load = 'loading' | 'ready' | 'error';
type Mode = { kind: 'create' } | { kind: 'edit'; id: string };

const BRANDS_PATH = `${routes.admin}/marques`;
const LOGO_FAILED = 'Le fichier n’a pas pu être téléversé.';

export function AdminBrandsView({ cloudName }: { cloudName: string | undefined }) {
  const { replace } = useRouter();
  const [load, setLoad] = useState<Load>('loading');
  const [brands, setBrands] = useState<AdminBrand[]>([]);
  const [tick, setTick] = useState(0);
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<Mode>({ kind: 'create' });
  const [formVersion, setFormVersion] = useState(0);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<BrandErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<AdminBrand | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const loginHref = `${routes.login}?next=${encodeURIComponent(BRANDS_PATH)}`;
  const editing =
    mode.kind === 'edit' ? (brands.find((item) => item.id === mode.id) ?? null) : null;

  useEffect(() => {
    const controller = new AbortController();
    fetchBrands(controller.signal)
      .then((items) => {
        if (controller.signal.aborted) return;
        setBrands(items);
        setLoad('ready');
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (errorInfo(error)?.status === 401) {
          replace(`${routes.login}?next=${encodeURIComponent(`${routes.admin}/marques`)}`);
          return;
        }
        setLoad((current) => (current === 'ready' ? current : 'error'));
      });
    return () => controller.abort();
  }, [tick, replace]);

  function startFresh() {
    setMode({ kind: 'create' });
    setErrors({});
    setFormError(null);
    setFormVersion((value) => value + 1);
  }

  function startEdit(brand: AdminBrand) {
    setMode({ kind: 'edit', id: brand.id });
    setErrors({});
    setFormError(null);
  }

  /** Creates or updates the brand. null = it failed and the form shows why. */
  async function persist(values: BrandValues): Promise<AdminBrand | null> {
    try {
      return editing
        ? await updateBrand(editing.id, toUpdateBody(values))
        : await createBrand(toCreateBody(values));
    } catch (error) {
      const info = errorInfo(error);
      if (info?.status === 401) replace(loginHref);
      else if (info?.status === 409)
        setErrors({ name: 'Une marque porte déjà ce nom ou ce slug.' });
      else if (info?.status === 400) setFormError('Corrigez les champs signalés.');
      else if (info?.status === 404) {
        setFormError('Cette marque n’existe plus. La liste est actualisée.');
        setTick((value) => value + 1);
      } else setFormError('L’enregistrement a échoué. Réessayez dans un instant.');
      return null;
    }
  }

  async function submit(values: BrandValues, logo: File | null) {
    const found = validateBrand(values);
    const logoProblem = logo ? checkLogo(logo) : null;
    if (logoProblem) found.logo = logoProblem;
    if (Object.keys(found).length > 0) {
      setErrors(found);
      setFormError(null);
      return;
    }

    setBusy(true);
    setErrors({});
    setFormError(null);
    const saved = await persist(values);
    if (!saved) {
      setBusy(false);
      return;
    }
    setBrands((current) => upsertBrand(current, saved));

    if (logo) {
      try {
        const withLogo = await uploadLogo(saved.id, logo);
        setBrands((current) => upsertBrand(current, withLogo));
      } catch (error) {
        setBusy(false);
        if (errorInfo(error)?.status === 401) {
          replace(loginHref);
          return;
        }
        // The brand is saved: keep it open so the logo can be sent again.
        toast.success('Marque enregistrée.');
        setMode({ kind: 'edit', id: saved.id });
        setErrors({ logo: LOGO_FAILED });
        return;
      }
    }

    setBusy(false);
    toast.success(editing ? 'Marque enregistrée.' : 'Marque ajoutée.');
    startFresh();
  }

  async function dropLogo() {
    if (!editing) return;
    setBusy(true);
    setFormError(null);
    try {
      const updated = await removeLogo(editing.id);
      setBrands((current) => upsertBrand(current, updated));
      toast.success('Logo supprimé.');
    } catch (error) {
      if (errorInfo(error)?.status === 401) replace(loginHref);
      else setFormError('La suppression du logo a échoué. Réessayez dans un instant.');
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteBrand(toDelete.id);
      const removedId = toDelete.id;
      setBrands((current) => current.filter((item) => item.id !== removedId));
      setToDelete(null);
      toast.success('Marque supprimée.');
      if (mode.kind === 'edit' && mode.id === removedId) startFresh();
    } catch (error) {
      const info = errorInfo(error);
      if (info?.status === 401) replace(loginHref);
      else if (info?.status === 409) {
        setDeleteError(
          'Cette marque a encore des produits. Déplacez-les ou supprimez-les d’abord.',
        );
      } else if (info?.status === 404) {
        setToDelete(null);
        setTick((value) => value + 1);
      } else setDeleteError('La suppression a échoué. Réessayez dans un instant.');
    } finally {
      setDeleting(false);
    }
  }

  const visible = filterBrands(brands, query);

  return (
    <div className="flex flex-col gap-5">
      {load === 'loading' ? (
        <div role="status" aria-label="Chargement des marques" className="flex flex-col gap-3">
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
          <h2 className="text-2xl font-bold">Impossible de charger les marques</h2>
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

      {load === 'ready' && brands.length === 0 ? (
        <EmptyPanel
          icon={Tag}
          title="Aucune marque"
          text="Ajoutez votre première marque pour pouvoir créer des produits."
        />
      ) : null}

      {load === 'ready' && brands.length > 0 ? (
        <section className="rounded-2xl border border-line bg-white">
          <div className="border-b border-line p-4">
            <label className="relative block">
              <span className="sr-only">Rechercher une marque</span>
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
                <Search className="size-4" aria-hidden="true" />
              </span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Rechercher une marque"
                className="min-h-11 w-full rounded-lg border border-ink/30 bg-white pl-10 pr-3 text-sm placeholder:text-muted focus:border-ink focus-visible:outline-none"
              />
            </label>
            <p className="sr-only" aria-live="polite">
              {visible.length} marque{visible.length > 1 ? 's' : ''}
            </p>
          </div>
          {visible.length === 0 ? (
            <div className="p-4">
              <EmptyPanel icon={Tag} title="Aucune marque trouvée" text="Modifiez la recherche." />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] text-left">
                <caption className="sr-only">Liste des marques</caption>
                <thead className="border-b border-line bg-page/60">
                  <tr>
                    <th scope="col" className="h-11 px-4 text-[13px] font-bold text-muted">
                      Logo
                    </th>
                    <th scope="col" className="h-11 px-4 text-[13px] font-bold text-muted">
                      Nom
                    </th>
                    <th
                      scope="col"
                      className="h-11 px-4 text-right text-[13px] font-bold text-muted"
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {visible.map((brand) => (
                    <tr key={brand.id} className="h-16 hover:bg-page/60">
                      <td className="w-24 px-4">
                        <div className="w-12 overflow-hidden rounded-lg">
                          <OrderImage image={brand.logo} name={brand.name} cloudName={cloudName} />
                        </div>
                      </td>
                      <th scope="row" className="px-4 font-bold">
                        {brand.name}
                      </th>
                      <td className="px-2">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            aria-label={`Modifier ${brand.name}`}
                            onClick={() => startEdit(brand)}
                            className="flex size-11 items-center justify-center rounded-lg hover:bg-soft"
                          >
                            <Pencil className="size-5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Supprimer ${brand.name}`}
                            onClick={() => {
                              setDeleteError(null);
                              setToDelete(brand);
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
          )}
        </section>
      ) : null}

      {load === 'ready' ? (
        <BrandForm
          key={editing ? editing.id : `new-${formVersion}`}
          brand={editing}
          busy={busy}
          errors={errors}
          formError={formError}
          onSubmit={(values, logo) => {
            void submit(values, logo);
          }}
          onCancel={startFresh}
          onRemoveLogo={() => {
            void dropLogo();
          }}
        />
      ) : null}

      <ConfirmDialog
        open={toDelete !== null}
        busy={deleting}
        error={deleteError}
        title="Supprimer cette marque ?"
        text="Une marque ne peut être supprimée que si aucun produit ne lui est rattaché. Cette action est définitive."
        confirmLabel="Supprimer"
        onKeep={() => setToDelete(null)}
        onConfirm={() => {
          void confirmDelete();
        }}
      />
    </div>
  );
}
