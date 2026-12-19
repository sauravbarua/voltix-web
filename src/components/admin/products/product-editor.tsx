'use client';

import { Archive, ArchiveRestore, CircleAlert, CircleCheck, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/account/confirm-dialog';
import {
  createProduct,
  getAdminProduct,
  listAdminBrandOptions,
  listAdminCategoryOptions,
  listCategoryAttributes,
  setProductStatus,
  updateProduct,
} from '@/features/admin/products/api';
import { saveFailure, statusErrorMessage } from '@/features/admin/products/errors';
import { leafCategoryOptions, type CategoryChoice } from '@/features/admin/products/format';
import {
  ADMIN_NEW_PRODUCT_PATH,
  ADMIN_PRODUCTS_PATH,
  adminProductPath,
  storefrontProductPath,
} from '@/features/admin/products/paths';
import {
  DESCRIPTION_MAX,
  EMPTY_PRODUCT,
  NAME_MAX,
  SHORT_MAX,
  productValuesOf,
  toCreateProductBody,
  toUpdateProductBody,
  validateProduct,
  type ProductErrors,
  type ProductValues,
} from '@/features/admin/products/product-form';
import type {
  AdminProduct,
  AttributeDef,
  AttributeValue,
  BrandChoice,
  ProductStatus,
} from '@/features/admin/products/schemas';
import { readSpecs, specInputsOf } from '@/features/admin/products/spec-form';
import {
  emptyVariant,
  readVariant,
  type VariantValues,
} from '@/features/admin/products/variant-form';
import { routes } from '@/lib/routes';
import { Field, INPUT_CLASS } from './field';
import { SpecFields } from './spec-fields';
import { StatusBadge } from './status-badge';
import { VariantFields } from './variant-fields';
import { ImagesSection } from './images-section';
import { VariantsSection } from './variants-section';
import { useUnsavedWarning } from '@/lib/use-unsaved-warning';

const CARD = 'rounded-2xl border border-line bg-white';
const CARD_TITLE = 'font-display text-xl font-bold';
const OUTLINE =
  'inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-semibold hover:bg-soft disabled:opacity-50';
const DARK =
  'inline-flex min-h-11 items-center gap-2 rounded-lg bg-ink px-4 text-sm font-semibold text-white hover:bg-ink/90 disabled:opacity-50';

interface Snapshot {
  values: ProductValues;
  specInputs: Record<string, string>;
}

const startOf = (product: AdminProduct | null): Snapshot =>
  product
    ? { values: productValuesOf(product), specInputs: specInputsOf(product.specs) }
    : { values: EMPTY_PRODUCT, specInputs: {} };

interface DefsState {
  categoryId: string;
  /** null = the request failed. */
  items: AttributeDef[] | null;
}

const byPosition = (a: AttributeDef, b: AttributeDef): number =>
  a.position - b.position || a.label.localeCompare(b.label, 'fr');

interface FormProps {
  /** null = a new product. */
  product: AdminProduct | null;
  brands: readonly BrandChoice[];
  categories: readonly CategoryChoice[];
  onSaved: (product: AdminProduct) => void;
  /** Sections shown between the specs and the save bar. */
  children?: (context: { axes: AttributeDef[] }) => ReactNode;
}

function EditorForm({ product, brands, categories, onSaved, children }: FormProps) {
  const { replace } = useRouter();
  const creating = product === null;
  const [start] = useState(() => startOf(product));
  const [values, setValues] = useState<ProductValues>(start.values);
  const [specInputs, setSpecInputs] = useState<Record<string, string>>(start.specInputs);
  const [variant, setVariant] = useState<VariantValues>(emptyVariant);
  const [baseline, setBaseline] = useState<Snapshot>(start);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<ProductErrors>({});
  const [specErrors, setSpecErrors] = useState<Record<string, string>>({});
  const [variantErrors, setVariantErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [defs, setDefs] = useState<DefsState | null>(null);
  const [defsTick, setDefsTick] = useState(0);

  const categoryId = values.categoryId;
  useEffect(() => {
    if (categoryId === '') return undefined;
    const controller = new AbortController();
    listCategoryAttributes(categoryId, controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) setDefs({ categoryId, items });
      })
      .catch(() => {
        if (!controller.signal.aborted) setDefs({ categoryId, items: null });
      });
    return () => controller.abort();
  }, [categoryId, defsTick]);

  const loadedDefs = defs !== null && defs.categoryId === categoryId ? defs : null;
  const defsStatus =
    categoryId === ''
      ? 'none'
      : loadedDefs === null
        ? 'loading'
        : loadedDefs.items === null
          ? 'error'
          : 'ready';
  const allDefs = loadedDefs?.items ?? [];
  const specDefs = allDefs.filter((def) => def.scope === 'PRODUCT').sort(byPosition);
  const axisDefs = allDefs.filter((def) => def.scope === 'VARIANT').sort(byPosition);

  const dirty = JSON.stringify({ values, specInputs }) !== JSON.stringify(baseline);
  useUnsavedWarning(dirty);
  const canSubmit =
    !busy &&
    (creating ? defsStatus === 'ready' || defsStatus === 'none' : defsStatus !== 'loading');
  const here = product ? adminProductPath(product.id) : ADMIN_NEW_PRODUCT_PATH;
  const categoryName = creating
    ? (categories
        .find((category) => category.id === categoryId)
        ?.label.split(' › ')
        .pop() ?? null)
    : (product?.category.name ?? null);

  const errorCount =
    Object.keys(errors).length + Object.keys(specErrors).length + Object.keys(variantErrors).length;

  function change(field: keyof ProductValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function changeCategory(id: string) {
    // The specs and the axes belong to the category: a new category starts them afresh.
    setValues((current) => ({ ...current, categoryId: id }));
    setSpecInputs({});
    setVariant(emptyVariant());
    setSpecErrors({});
    setVariantErrors({});
  }

  function cancel() {
    setValues(baseline.values);
    setSpecInputs(baseline.specInputs);
    setErrors({});
    setSpecErrors({});
    setFormError(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;

    const found = validateProduct(values, creating);
    const specRead: {
      specs: Record<string, AttributeValue> | null;
      errors: Record<string, string>;
    } = defsStatus === 'ready' ? readSpecs(specDefs, specInputs) : { specs: null, errors: {} };
    const variantRead = creating ? readVariant(variant, axisDefs, { requireAxes: false }) : null;
    setErrors(found);
    setSpecErrors(specRead.errors);
    setVariantErrors(variantRead?.errors ?? {});
    setFormError(null);
    const problems =
      Object.keys(found).length +
      Object.keys(specRead.errors).length +
      Object.keys(variantRead?.errors ?? {}).length;
    if (problems > 0) return;

    setBusy(true);
    try {
      if (creating) {
        if (variantRead?.body == null || specRead.specs === null) return;
        const created = await createProduct(
          toCreateProductBody(values, specRead.specs, variantRead.body),
        );
        toast.success('Produit créé.');
        replace(adminProductPath(created.id));
      } else {
        const updated = await updateProduct(
          product.id,
          toUpdateProductBody(values, baseline.values.slug, specRead.specs),
        );
        const next = startOf(updated);
        setValues(next.values);
        setSpecInputs(next.specInputs);
        setBaseline(next);
        onSaved(updated);
        toast.success('Produit enregistré.');
      }
    } catch (error) {
      const failure = saveFailure(error);
      if (failure.kind === 'login') replace(`${routes.login}?next=${encodeURIComponent(here)}`);
      else setFormError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        void submit(event);
      }}
      className="flex flex-col gap-5"
    >
      {errorCount > 0 || formError !== null ? (
        <p
          role="alert"
          className="flex items-center gap-2 rounded-xl bg-bad-bg px-4 py-3 text-sm font-semibold text-bad-ink"
        >
          <CircleAlert className="size-5 shrink-0" aria-hidden="true" />
          {formError ??
            (errorCount === 1
              ? '1 champ est à corriger avant l’enregistrement.'
              : `${errorCount} champs sont à corriger avant l’enregistrement.`)}
        </p>
      ) : null}

      <section className={CARD}>
        <div className="border-b border-line px-5 py-3">
          <h2 className={CARD_TITLE}>Informations générales</h2>
        </div>
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field id="p-name" label="Nom du produit" required error={errors.name}>
              {(control) => (
                <input
                  {...control}
                  value={values.name}
                  maxLength={NAME_MAX}
                  onChange={(event) => change('name', event.target.value)}
                  className={INPUT_CLASS}
                />
              )}
            </Field>
          </div>
          <Field id="p-brand" label="Marque" required error={errors.brandId}>
            {(control) => (
              <select
                {...control}
                value={values.brandId}
                onChange={(event) => change('brandId', event.target.value)}
                className={INPUT_CLASS}
              >
                <option value="">Choisissez une marque</option>
                {brands.map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name}
                  </option>
                ))}
              </select>
            )}
          </Field>
          {creating ? (
            <Field id="p-category" label="Catégorie" required error={errors.categoryId}>
              {(control) => (
                <select
                  {...control}
                  value={values.categoryId}
                  onChange={(event) => changeCategory(event.target.value)}
                  className={INPUT_CLASS}
                >
                  <option value="">Choisissez une catégorie</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.label}
                    </option>
                  ))}
                </select>
              )}
            </Field>
          ) : (
            <Field
              id="p-category"
              label="Catégorie"
              hint="La catégorie ne peut pas être modifiée après la création."
            >
              {(control) => (
                <input
                  {...control}
                  value={product?.category.name ?? ''}
                  readOnly
                  className={INPUT_CLASS}
                />
              )}
            </Field>
          )}
          <div className="sm:col-span-2">
            <Field
              id="p-slug"
              label="Slug"
              hint="Facultatif. Minuscules, chiffres et tirets."
              error={errors.slug}
            >
              {(control) => (
                <input
                  {...control}
                  value={values.slug}
                  placeholder="apple-iphone-15"
                  onChange={(event) => change('slug', event.target.value)}
                  className={INPUT_CLASS}
                />
              )}
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field id="p-short" label="Description courte" required error={errors.shortDescription}>
              {(control) => (
                <input
                  {...control}
                  value={values.shortDescription}
                  maxLength={SHORT_MAX}
                  onChange={(event) => change('shortDescription', event.target.value)}
                  className={INPUT_CLASS}
                />
              )}
            </Field>
            <p className="mt-1 text-right text-[13px] text-muted">
              {values.shortDescription.length} / {SHORT_MAX}
            </p>
          </div>
          <div className="sm:col-span-2">
            <Field id="p-desc" label="Description" required error={errors.description}>
              {(control) => (
                <textarea
                  {...control}
                  value={values.description}
                  maxLength={DESCRIPTION_MAX}
                  rows={6}
                  onChange={(event) => change('description', event.target.value)}
                  className={`${INPUT_CLASS} py-2`}
                />
              )}
            </Field>
            <p className="mt-1 text-right text-[13px] text-muted">
              {values.description.length} / {DESCRIPTION_MAX}
            </p>
          </div>
        </div>
      </section>

      <section className={CARD}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3">
          <h2 className={CARD_TITLE}>Caractéristiques</h2>
          <Link href={`${routes.admin}/categories`} className="text-sm font-bold underline">
            Modifier les définitions
          </Link>
        </div>
        <div className="flex flex-col gap-4 p-5">
          {defsStatus === 'none' ? (
            <p className="text-sm text-muted">Choisissez d’abord une catégorie.</p>
          ) : null}
          {defsStatus === 'loading' ? (
            <p role="status" className="text-sm text-muted">
              Chargement des caractéristiques…
            </p>
          ) : null}
          {defsStatus === 'error' ? (
            <div role="alert" className="flex flex-wrap items-center gap-3 text-sm">
              <span className="font-semibold text-bad-ink">
                Les caractéristiques n’ont pas pu être chargées.
              </span>
              <button
                type="button"
                onClick={() => {
                  setDefs(null);
                  setDefsTick((value) => value + 1);
                }}
                className={OUTLINE}
              >
                Réessayer
              </button>
            </div>
          ) : null}
          {defsStatus === 'ready' ? (
            <>
              <p className="flex items-start gap-2 text-sm text-muted">
                Champs générés à partir des définitions de la catégorie « {categoryName} » (portée
                Produit). Les attributs de portée Variante, comme le coloris et le stockage, se
                renseignent dans les variantes.
              </p>
              {specDefs.length === 0 ? (
                <p className="text-sm text-muted">
                  Cette catégorie n’a pas de caractéristique de portée Produit.
                </p>
              ) : (
                <SpecFields
                  defs={specDefs}
                  inputs={specInputs}
                  errors={specErrors}
                  onChange={(key, value) =>
                    setSpecInputs((current) => ({ ...current, [key]: value }))
                  }
                />
              )}
            </>
          ) : null}
        </div>
      </section>

      {creating ? (
        <section className={CARD}>
          <div className="border-b border-line px-5 py-3">
            <h2 className={CARD_TITLE}>Première variante</h2>
          </div>
          <div className="flex flex-col gap-4 p-5">
            <p className="text-sm text-muted">
              Un produit a besoin d’au moins une variante. Vous pourrez en ajouter d’autres après la
              création.
            </p>
            <VariantFields
              values={variant}
              onChange={setVariant}
              axes={axisDefs}
              errors={variantErrors}
              idPrefix="variant"
              opening
            />
          </div>
        </section>
      ) : null}

      {children?.({ axes: axisDefs })}

      {creating || dirty ? (
        <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 shadow-lg">
          <p className="flex items-center gap-2 text-sm font-semibold">
            {dirty && !creating ? (
              <>
                <CircleAlert className="size-5 text-warn-dot" aria-hidden="true" />
                Modifications non enregistrées
              </>
            ) : null}
          </p>
          <div className="flex gap-2">
            {creating ? (
              <Link href={ADMIN_PRODUCTS_PATH} className={OUTLINE}>
                Annuler
              </Link>
            ) : (
              <button type="button" onClick={cancel} disabled={busy} className={OUTLINE}>
                Annuler
              </button>
            )}
            <button type="submit" disabled={!canSubmit} className={DARK}>
              {busy ? 'Enregistrement…' : creating ? 'Créer le produit' : 'Enregistrer'}
            </button>
          </div>
        </div>
      ) : null}
    </form>
  );
}

type Reference = { brands: BrandChoice[]; categories: CategoryChoice[] } | 'error' | null;
type Loaded =
  { status: 'ready'; product: AdminProduct } | { status: 'missing' } | { status: 'error' };

const STATUS_DONE: Record<ProductStatus, string> = {
  ACTIVE: 'Produit actif.',
  DRAFT: 'Produit remis en brouillon.',
  ARCHIVED: 'Produit archivé.',
};

export function ProductEditor({ productId }: { productId: string | null }) {
  const creating = productId === null;
  const [reference, setReference] = useState<Reference>(null);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [tick, setTick] = useState(0);
  const [statusBusy, setStatusBusy] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [archiveError, setArchiveError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      listAdminBrandOptions(controller.signal),
      listAdminCategoryOptions(controller.signal),
    ])
      .then(([brands, categories]) => {
        if (!controller.signal.aborted)
          setReference({ brands, categories: leafCategoryOptions(categories) });
      })
      .catch(() => {
        if (!controller.signal.aborted) setReference('error');
      });
    return () => controller.abort();
  }, [tick]);

  useEffect(() => {
    if (productId === null) return undefined;
    const controller = new AbortController();
    getAdminProduct(productId, controller.signal)
      .then((product) => {
        if (!controller.signal.aborted) setLoaded({ status: 'ready', product });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const status = (error as { status?: unknown } | null)?.status;
        setLoaded({ status: status === 404 || status === 400 ? 'missing' : 'error' });
      });
    return () => controller.abort();
  }, [productId, tick]);

  const product = loaded?.status === 'ready' ? loaded.product : null;

  /** Returns null when the change worked, otherwise a message to show. */
  async function applyStatus(status: ProductStatus): Promise<string | null> {
    if (product === null) return null;
    setStatusBusy(true);
    try {
      const updated = await setProductStatus(product.id, status);
      setLoaded({ status: 'ready', product: updated });
      toast.success(STATUS_DONE[status]);
      return null;
    } catch (error) {
      return statusErrorMessage(error);
    } finally {
      setStatusBusy(false);
    }
  }

  async function activate(status: ProductStatus) {
    const message = await applyStatus(status);
    if (message !== null) toast.error(message);
  }

  async function archive() {
    setArchiveError(null);
    const message = await applyStatus('ARCHIVED');
    if (message === null) setArchiving(false);
    else setArchiveError(message);
  }

  let body: ReactNode;
  if (reference === 'error' || loaded?.status === 'error') {
    body = (
      <div role="alert" className={`${CARD} px-6 py-12 text-center`}>
        <h2 className="text-lg font-semibold">Impossible de charger le formulaire</h2>
        <p className="mt-2 text-sm text-muted">
          Une erreur est survenue. Vérifiez votre connexion puis réessayez.
        </p>
        <button
          type="button"
          onClick={() => {
            setReference(null);
            setLoaded(null);
            setTick((value) => value + 1);
          }}
          className={`${DARK} mt-5`}
        >
          Réessayer
        </button>
      </div>
    );
  } else if (loaded?.status === 'missing') {
    body = (
      <div className={`${CARD} px-6 py-12 text-center`}>
        <h2 className="text-lg font-semibold">Produit introuvable</h2>
        <p className="mt-2 text-sm text-muted">
          Ce produit n’existe plus ou le lien est incorrect.
        </p>
        <Link href={ADMIN_PRODUCTS_PATH} className={`${DARK} mt-5`}>
          Retour aux produits
        </Link>
      </div>
    );
  } else if (reference === null || (!creating && product === null)) {
    body = (
      <div aria-busy="true" aria-label="Chargement du formulaire" className="flex flex-col gap-4">
        <div className="h-64 animate-pulse rounded-2xl bg-soft" />
        <div className="h-40 animate-pulse rounded-2xl bg-soft" />
      </div>
    );
  } else {
    body = (
      <>
        {product ? (
          <div className={`${CARD} flex flex-wrap items-center justify-between gap-3 p-4`}>
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-muted">Statut</span>
              <StatusBadge status={product.status} />
            </div>
            <div className="flex flex-wrap gap-2">
              {product.status === 'DRAFT' ? (
                <button
                  type="button"
                  disabled={statusBusy}
                  onClick={() => void activate('ACTIVE')}
                  className={DARK}
                >
                  <CircleCheck className="size-4" aria-hidden="true" />
                  Passer en Actif
                </button>
              ) : null}
              {product.status === 'ARCHIVED' ? (
                <button
                  type="button"
                  disabled={statusBusy}
                  onClick={() => void activate('ACTIVE')}
                  className={DARK}
                >
                  <ArchiveRestore className="size-4" aria-hidden="true" />
                  Réactiver
                </button>
              ) : (
                <button
                  type="button"
                  disabled={statusBusy}
                  onClick={() => {
                    setArchiveError(null);
                    setArchiving(true);
                  }}
                  className={OUTLINE}
                >
                  <Archive className="size-4" aria-hidden="true" />
                  Archiver
                </button>
              )}
              {product.status === 'ACTIVE' ? (
                <Link
                  href={storefrontProductPath(product.slug)}
                  target="_blank"
                  rel="noreferrer"
                  className={OUTLINE}
                >
                  <ExternalLink className="size-4" aria-hidden="true" />
                  Voir sur la boutique
                </Link>
              ) : null}
            </div>
          </div>
        ) : null}
        <EditorForm
          product={product}
          brands={reference?.brands ?? []}
          categories={reference?.categories ?? []}
          onSaved={(updated) => setLoaded({ status: 'ready', product: updated })}
        >
          {product
            ? ({ axes }) => (
                <>
                  <VariantsSection
                    product={product}
                    axes={axes}
                    onProduct={(updated) => setLoaded({ status: 'ready', product: updated })}
                  />
                  <ImagesSection
                    product={product}
                    onProduct={(updated) => setLoaded({ status: 'ready', product: updated })}
                  />
                </>
              )
            : undefined}
        </EditorForm>
      </>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-3xl font-bold lg:text-4xl">
        {creating ? 'Nouveau produit' : 'Modifier le produit'}
      </h1>
      {body}
      <ConfirmDialog
        open={archiving}
        busy={statusBusy}
        error={archiveError}
        title="Archiver ce produit ?"
        text={`« ${product?.name ?? ''} » ne sera plus visible sur la boutique. Vous pourrez le réactiver à tout moment.`}
        confirmLabel="Archiver"
        onKeep={() => setArchiving(false)}
        onConfirm={() => void archive()}
      />
    </div>
  );
}
