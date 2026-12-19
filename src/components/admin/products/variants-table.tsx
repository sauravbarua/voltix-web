import { Pencil } from 'lucide-react';
import { formatPrice } from '@/features/admin/products/format';
import type { AdminVariant, AttributeDef } from '@/features/admin/products/schemas';
import { formatInput } from '@/features/admin/products/spec-form';

function axisText(axis: AttributeDef, variant: AdminVariant): string {
  const value = variant.attributes[axis.key];
  if (value === undefined) return '—';
  if (typeof value === 'boolean') return value ? 'Oui' : 'Non';
  return axis.unit ? `${formatInput(value)} ${axis.unit}` : formatInput(value);
}

interface VariantsTableProps {
  variants: readonly AdminVariant[];
  axes: readonly AttributeDef[];
  /** When given, each row gets an edit button. */
  onEdit?: (variant: AdminVariant) => void;
}

export function VariantsTable({ variants, axes, onEdit }: VariantsTableProps) {
  if (variants.length === 0)
    return <p className="text-sm text-muted">Ce produit n’a pas encore de variante.</p>;
  return (
    <div className="overflow-x-auto rounded-xl border border-line">
      <table className="w-full min-w-[720px] text-left text-sm">
        <caption className="sr-only">Variantes du produit</caption>
        <thead className="bg-page text-xs uppercase tracking-wide text-muted">
          <tr>
            <th scope="col" className="px-3 py-2.5 font-semibold">
              SKU
            </th>
            <th scope="col" className="px-3 py-2.5 font-semibold">
              EAN
            </th>
            {axes.map((axis) => (
              <th key={axis.key} scope="col" className="px-3 py-2.5 font-semibold">
                {axis.label}
              </th>
            ))}
            <th scope="col" className="px-3 py-2.5 font-semibold">
              Prix
            </th>
            <th scope="col" className="px-3 py-2.5 font-semibold">
              Prix barré
            </th>
            <th scope="col" className="px-3 py-2.5 font-semibold">
              Stock
            </th>
            <th scope="col" className="px-3 py-2.5 font-semibold">
              Actif
            </th>
            {onEdit ? (
              <th scope="col" className="px-3 py-2.5 font-semibold">
                <span className="sr-only">Modifier</span>
              </th>
            ) : null}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {variants.map((variant) => (
            <tr key={variant.id}>
              <th scope="row" className="px-3 py-2.5 font-semibold">
                {variant.sku}
              </th>
              <td className="px-3 py-2.5 text-muted">{variant.ean ?? '—'}</td>
              {axes.map((axis) => (
                <td key={axis.key} className="px-3 py-2.5">
                  <span className="inline-flex items-center gap-2">
                    {variant.swatches[axis.key] ? (
                      <span
                        aria-hidden="true"
                        className="size-3.5 rounded-full border border-line"
                        style={{ backgroundColor: variant.swatches[axis.key] }}
                      />
                    ) : null}
                    {axisText(axis, variant)}
                  </span>
                </td>
              ))}
              <td className="whitespace-nowrap px-3 py-2.5 font-semibold">
                {formatPrice(variant.priceCents)}
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-muted">
                {variant.compareAtPriceCents === null
                  ? '—'
                  : formatPrice(variant.compareAtPriceCents)}
              </td>
              <td className="px-3 py-2.5">{variant.stockAvailable}</td>
              <td className="px-3 py-2.5">{variant.isActive ? 'Oui' : 'Non'}</td>
              {onEdit ? (
                <td className="px-3 py-2.5">
                  <button
                    type="button"
                    aria-label={`Modifier la variante ${variant.sku}`}
                    title="Modifier la variante"
                    onClick={() => onEdit(variant)}
                    className="inline-flex size-10 items-center justify-center rounded-lg text-muted hover:bg-soft hover:text-ink"
                  >
                    <Pencil className="size-4" aria-hidden="true" />
                  </button>
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
