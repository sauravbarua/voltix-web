'use client';

import { Folder, Package, Search, Tag } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react';

import { brandPath, categoryPath, productPath } from '@/features/catalog/paths';
import { fetchSuggestions } from '@/features/search/api';
import { isSearchable, normalizeQuery } from '@/features/search/query';
import type { Suggestions } from '@/features/search/schemas';
import { buildImageUrl } from '@/lib/cloudinary';
import { formatEuros } from '@/lib/format';

const DEBOUNCE_MS = 250;

type Outcome = { term: string; data: Suggestions | null };

const ROW =
  'flex min-h-11 items-center gap-3 rounded-lg px-3 py-1.5 hover:bg-page focus-visible:bg-page';
const TITLE = 'px-3 pb-1 pt-3 text-xs font-bold uppercase tracking-wide text-muted';

interface SearchBoxProps {
  cloudName?: string | undefined;
}

export function SearchBox({ cloudName }: SearchBoxProps) {
  const [value, setValue] = useState('');
  const [open, setOpen] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const panelId = useId();

  const normalized = normalizeQuery(value);
  const term = isSearchable(normalized) ? normalized : null;

  useEffect(() => {
    if (term === null) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetchSuggestions(term, controller.signal)
        .then((data) => {
          if (!controller.signal.aborted) setOutcome({ term, data });
        })
        .catch(() => {
          if (!controller.signal.aborted) setOutcome({ term, data: null });
        });
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term]);

  const current = outcome !== null && outcome.term === term ? outcome : null;
  const close = () => setOpen(false);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      input.current?.focus();
      setOpen(false);
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const links = Array.from(
      root.current?.querySelectorAll<HTMLAnchorElement>('a[data-suggestion]') ?? [],
    );
    if (links.length === 0) return;
    event.preventDefault();
    const index = links.findIndex((link) => link === document.activeElement);
    const next = event.key === 'ArrowDown' ? index + 1 : index - 1;
    if (next < 0) input.current?.focus();
    else links[Math.min(next, links.length - 1)]?.focus();
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    if (!root.current?.contains(event.relatedTarget)) setOpen(false);
  }

  const data = current?.data ?? null;
  const empty =
    data !== null && data.products.length + data.categories.length + data.brands.length === 0;

  return (
    <div ref={root} className="contents" onKeyDown={handleKeyDown} onBlur={handleBlur}>
      <label htmlFor="q" className="sr-only">
        Rechercher un produit, une catégorie ou une marque
      </label>
      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted">
        <Search className="size-5" aria-hidden="true" />
      </span>
      <input
        ref={input}
        id="q"
        name="q"
        type="search"
        autoComplete="off"
        maxLength={100}
        placeholder="Rechercher un produit, une marque…"
        value={value}
        aria-controls={open && term !== null ? panelId : undefined}
        onChange={(event) => {
          setValue(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        className="h-12 w-full rounded-full border-[1.5px] border-ink/30 bg-page pl-12 pr-24 text-base placeholder:text-muted focus:border-ink focus:bg-white"
      />
      <button
        type="submit"
        className="absolute right-1.5 top-1/2 h-9 -translate-y-1/2 rounded-full bg-ink px-4 text-sm font-bold text-page hover:bg-black"
      >
        Chercher
      </button>

      {open && term !== null ? (
        <div
          id={panelId}
          aria-label="Suggestions de recherche"
          className="absolute inset-x-0 top-full z-50 mt-2 rounded-2xl border border-line bg-white p-2 shadow-xl"
        >
          {current === null ? (
            <p role="status" className="px-3 py-4 text-sm text-muted">
              Recherche en cours…
            </p>
          ) : data === null ? (
            <p role="status" className="px-3 py-4 text-sm text-muted">
              Suggestions indisponibles. Appuyez sur Entrée pour lancer la recherche.
            </p>
          ) : empty ? (
            <p role="status" className="px-3 py-4 text-sm text-muted">
              Aucune suggestion
            </p>
          ) : (
            <>
              {data.products.length > 0 ? (
                <>
                  <p className={TITLE}>Produits</p>
                  <ul>
                    {data.products.map((product) => (
                      <li key={product.id}>
                        <Link
                          href={productPath(product.slug)}
                          data-suggestion=""
                          onClick={close}
                          className={ROW}
                        >
                          <span className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md bg-soft text-ink/60">
                            {product.image !== null && cloudName ? (
                              <Image
                                src={buildImageUrl(cloudName, product.image.publicId, 72)}
                                alt=""
                                width={36}
                                height={36}
                                unoptimized
                                className="size-9 object-contain"
                              />
                            ) : (
                              <Package className="size-5" aria-hidden="true" />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-bold">
                              {product.brand.name} {product.name}
                            </span>
                            <span className="block text-[13px] text-muted">
                              {formatEuros(product.priceFromCents)}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
              {data.categories.length > 0 ? (
                <>
                  <p className={TITLE}>Catégories</p>
                  <ul>
                    {data.categories.map((category) => (
                      <li key={category.id}>
                        <Link
                          href={categoryPath(category.slug)}
                          data-suggestion=""
                          onClick={close}
                          className={ROW}
                        >
                          <Folder className="size-5 shrink-0 text-muted" aria-hidden="true" />
                          <span className="min-w-0 flex-1 truncate text-sm font-bold">
                            {category.name}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
              {data.brands.length > 0 ? (
                <>
                  <p className={TITLE}>Marques</p>
                  <ul>
                    {data.brands.map((brand) => (
                      <li key={brand.id}>
                        <Link
                          href={brandPath(brand.slug)}
                          data-suggestion=""
                          onClick={close}
                          className={ROW}
                        >
                          <Tag className="size-5 shrink-0 text-muted" aria-hidden="true" />
                          <span className="min-w-0 flex-1 truncate text-sm font-bold">
                            {brand.name}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
