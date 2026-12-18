import type { ProductDetail } from '@/features/catalog/product-schemas';
import { valueState, type Selection } from '@/features/catalog/variant-selection';
import { cn } from '@/lib/utils';

interface VariantPickerProps {
  detail: ProductDetail;
  selection: Selection;
  onSelect: (axisKey: string, value: string) => void;
}

const focusRing =
  'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent';

/** One radio group per axis: round swatches for colours, pills for the rest. */
export function VariantPicker({ detail, selection, onSelect }: VariantPickerProps) {
  if (detail.axes.length === 0) return null;

  return (
    <>
      {detail.axes.map((axis) => {
        const isSwatch = axis.values.some((value) => value.swatchHex !== null);
        return (
          <fieldset key={axis.key}>
            <legend className="mb-2 text-sm font-bold">{axis.label}</legend>
            <div className={cn('flex flex-wrap', isSwatch ? 'gap-1' : 'gap-2')}>
              {axis.values.map((value) => {
                const unavailable =
                  valueState(detail, selection, axis.key, value.value) === 'unavailable';
                return (
                  <label key={value.value} className="relative">
                    <input
                      type="radio"
                      name={axis.key}
                      value={value.value}
                      checked={selection[axis.key] === value.value}
                      onChange={() => onSelect(axis.key, value.value)}
                      className="peer sr-only"
                    />
                    {isSwatch ? (
                      <span
                        className={cn(
                          'flex size-11 cursor-pointer items-center justify-center rounded-full border-2 border-transparent peer-checked:border-ink',
                          focusRing,
                        )}
                      >
                        <span
                          className={cn(
                            'size-8 rounded-full ring-1 ring-ink/20',
                            unavailable && 'opacity-40',
                          )}
                          style={{ backgroundColor: value.swatchHex ?? undefined }}
                        />
                      </span>
                    ) : (
                      <span
                        className={cn(
                          'flex min-h-11 cursor-pointer items-center rounded-full border-[1.5px] border-ink/30 bg-white px-5 font-bold transition peer-checked:border-ink peer-checked:bg-ink peer-checked:text-page motion-reduce:transition-none',
                          focusRing,
                          unavailable && 'border-dashed bg-transparent text-muted line-through',
                        )}
                      >
                        {value.label}
                      </span>
                    )}
                    <span className="sr-only">
                      {isSwatch ? value.label : null}
                      {unavailable ? ' (indisponible)' : null}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        );
      })}
      <p className="text-[13px] text-muted">Les combinaisons indisponibles sont barrées.</p>
    </>
  );
}
