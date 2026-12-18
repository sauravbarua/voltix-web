'use client';

import { ChevronDown, CircleAlert, Star } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition, type KeyboardEvent, type ReactNode } from 'react';
import {
  MIN_RATINGS,
  centsToEuros,
  listingHref,
  parseEuros,
  type CategoryOption,
  type ListingParams,
} from '@/features/catalog/listing-query';
import type { FacetValue, PriceBounds } from '@/features/catalog/listing-schemas';
import { cn } from '@/lib/utils';

interface FiltersFormProps {
  /** Makes ids and radio names unique when the form is rendered twice (sidebar and drawer). */
  idPrefix: string;
  pathname: string;
  params: ListingParams;
  bounds: PriceBounds;
  /** Category page: the subcategories to link to. */
  subcategories?: { name: string; href: string }[];
  /** Category page: the brand facet. */
  brands?: FacetValue[];
  /** Brand page: the category tree, flattened. */
  categories?: CategoryOption[];
}

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="group border-b border-line py-3" open>
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-bold">
        {title}
        <ChevronDown className="size-5 transition group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="mt-1 flex flex-col">{children}</div>
    </details>
  );
}

interface RadioRowProps {
  name: string;
  checked: boolean;
  onSelect: () => void;
  children: ReactNode;
  indent?: number;
  label?: string;
}

function RadioRow({ name, checked, onSelect, children, indent = 0, label }: RadioRowProps) {
  return (
    <label
      className={cn(
        'flex min-h-11 cursor-pointer items-center gap-3 text-sm',
        indent === 1 && 'pl-5',
        indent >= 2 && 'pl-10',
      )}
    >
      <input
        type="radio"
        name={name}
        checked={checked}
        aria-label={label}
        onChange={onSelect}
        className="size-5 shrink-0 accent-accent"
      />
      <span className="flex flex-1 items-center justify-between gap-2">{children}</span>
    </label>
  );
}

interface ToggleProps {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function Toggle({ id, label, checked, onChange }: ToggleProps) {
  return (
    <label htmlFor={id} className="flex min-h-11 cursor-pointer items-center justify-between gap-3">
      <span className="text-sm font-medium">{label}</span>
      <span className="relative">
        <input
          id={id}
          type="checkbox"
          role="switch"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="peer sr-only"
        />
        <span
          className="block h-7 w-12 rounded-full bg-ink/30 transition peer-checked:bg-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent motion-reduce:transition-none"
          aria-hidden="true"
        />
        <span
          className="absolute left-1 top-1 size-5 rounded-full bg-white transition peer-checked:translate-x-5 motion-reduce:transition-none"
          aria-hidden="true"
        />
      </span>
    </label>
  );
}

interface PriceFieldsProps {
  idPrefix: string;
  minCents: number | null;
  maxCents: number | null;
  bounds: PriceBounds;
  onCommit: (min: number | null, max: number | null) => void;
}

/** Two text fields in euros. The values are checked and sent on blur or Enter, never half-typed. */
function PriceFields({ idPrefix, minCents, maxCents, bounds, onCommit }: PriceFieldsProps) {
  const [minText, setMinText] = useState(centsToEuros(minCents));
  const [maxText, setMaxText] = useState(centsToEuros(maxCents));
  const [error, setError] = useState<string | null>(null);
  const errorId = `${idPrefix}-prix-erreur`;

  function commit() {
    const min = parseEuros(minText);
    const max = parseEuros(maxText);
    if (!min.valid || !max.valid) {
      setError('Saisissez un montant valide, par exemple 299 ou 1 299,90.');
      return;
    }
    if (min.cents !== null && max.cents !== null && min.cents > max.cents) {
      setError('Le prix minimum dépasse le prix maximum.');
      return;
    }
    setError(null);
    if (min.cents !== minCents || max.cents !== maxCents) onCommit(min.cents, max.cents);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    commit();
  }

  const field = (
    id: string,
    label: string,
    value: string,
    set: (v: string) => void,
    hint: number | null,
  ) => (
    <div className="flex flex-1 flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-bold">
        {label}
      </label>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={value}
        placeholder={centsToEuros(hint)}
        aria-invalid={error !== null || undefined}
        aria-describedby={error !== null ? errorId : undefined}
        onChange={(event) => set(event.target.value)}
        onBlur={commit}
        onKeyDown={onKeyDown}
        className={cn(
          'min-h-11 w-full rounded-lg border-[1.5px] bg-white px-3 text-base placeholder:text-muted focus:border-ink',
          error !== null ? 'border-accent' : 'border-ink/30',
        )}
      />
    </div>
  );

  return (
    <div>
      <div className="flex items-end gap-2">
        {field(`${idPrefix}-prix-min`, 'Min', minText, setMinText, bounds.min)}
        <span className="pb-3 text-muted" aria-hidden="true">
          –
        </span>
        {field(`${idPrefix}-prix-max`, 'Max', maxText, setMaxText, bounds.max)}
      </div>
      {error !== null && (
        <p
          id={errorId}
          role="alert"
          className="mt-2 flex items-start gap-1.5 text-sm font-bold text-accent"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

export function FiltersForm({
  idPrefix,
  pathname,
  params,
  bounds,
  subcategories = [],
  brands = [],
  categories = [],
}: FiltersFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function go(patch: Partial<ListingParams>) {
    startTransition(() => {
      router.push(listingHref(pathname, params, patch), { scroll: false });
    });
  }

  return (
    <form
      aria-label="Filtres"
      aria-busy={pending}
      className="flex flex-col"
      onSubmit={(event) => event.preventDefault()}
    >
      {subcategories.length > 0 && (
        <FilterGroup title="Sous-catégories">
          <ul className="flex flex-col">
            {subcategories.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex min-h-11 items-center text-sm hover:text-accent"
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </FilterGroup>
      )}

      {brands.length > 0 && (
        <FilterGroup title="Marque">
          <RadioRow
            name={`${idPrefix}-marque`}
            checked={params.brand === null}
            onSelect={() => go({ brand: null })}
          >
            Toutes les marques
          </RadioRow>
          {brands.map((brand) => (
            <RadioRow
              key={brand.value}
              name={`${idPrefix}-marque`}
              checked={params.brand === brand.value}
              onSelect={() => go({ brand: brand.value })}
            >
              <span>{brand.label}</span>
              <span className="text-muted">{brand.count}</span>
            </RadioRow>
          ))}
        </FilterGroup>
      )}

      {categories.length > 0 && (
        <FilterGroup title="Catégorie">
          <div className="max-h-64 overflow-y-auto pr-1">
            <RadioRow
              name={`${idPrefix}-categorie`}
              checked={params.category === null}
              onSelect={() => go({ category: null })}
            >
              Toutes les catégories
            </RadioRow>
            {categories.map((category) => (
              <RadioRow
                key={category.slug}
                name={`${idPrefix}-categorie`}
                indent={category.depth}
                checked={params.category === category.slug}
                onSelect={() => go({ category: category.slug })}
              >
                {category.name}
              </RadioRow>
            ))}
          </div>
        </FilterGroup>
      )}

      <FilterGroup title="Prix (en €)">
        <PriceFields
          key={`${params.minPriceCents}-${params.maxPriceCents}`}
          idPrefix={idPrefix}
          minCents={params.minPriceCents}
          maxCents={params.maxPriceCents}
          bounds={bounds}
          onCommit={(min, max) => go({ minPriceCents: min, maxPriceCents: max })}
        />
      </FilterGroup>

      <FilterGroup title="Disponibilité">
        <Toggle
          id={`${idPrefix}-en-stock`}
          label="En stock uniquement"
          checked={params.inStock}
          onChange={(inStock) => go({ inStock })}
        />
      </FilterGroup>

      <FilterGroup title="Note minimale">
        <RadioRow
          name={`${idPrefix}-note`}
          checked={params.minRating === null}
          onSelect={() => go({ minRating: null })}
        >
          Toutes les notes
        </RadioRow>
        {MIN_RATINGS.map((rating) => (
          <RadioRow
            key={rating}
            name={`${idPrefix}-note`}
            label={`${rating} étoiles et plus`}
            checked={params.minRating === rating}
            onSelect={() => go({ minRating: rating })}
          >
            <span className="inline-flex items-center gap-3">
              <span className="inline-flex text-amber-600" aria-hidden="true">
                {Array.from({ length: rating }, (_, index) => (
                  <Star key={index} className="size-4 fill-current" />
                ))}
              </span>
              <span aria-hidden="true">{rating} et plus</span>
            </span>
          </RadioRow>
        ))}
      </FilterGroup>

      <FilterGroup title="Promotion">
        <Toggle
          id={`${idPrefix}-en-promo`}
          label="En promotion"
          checked={params.onSale}
          onChange={(onSale) => go({ onSale })}
        />
      </FilterGroup>
    </form>
  );
}
