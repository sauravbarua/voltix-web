import { defLabel } from '@/features/admin/products/spec-form';
import type { AttributeDef } from '@/features/admin/products/schemas';
import { hasSwatch, type VariantValues } from '@/features/admin/products/variant-form';
import { Field, INPUT_CLASS, ValueControl } from './field';

interface VariantFieldsProps {
  values: VariantValues;
  onChange: (next: VariantValues) => void;
  axes: readonly AttributeDef[];
  errors: Readonly<Record<string, string>>;
  /** Prefix of the field ids, so two forms on one page never share an id. */
  idPrefix: string;
  /** On a new variant the stock is the opening stock; later it is changed from the Stock page. */
  opening: boolean;
}

export function VariantFields({
  values,
  onChange,
  axes,
  errors,
  idPrefix,
  opening,
}: VariantFieldsProps) {
  const id = (name: string) => `${idPrefix}-${name}`;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field id={id('sku')} label="SKU" required error={errors.sku}>
        {(control) => (
          <input
            {...control}
            value={values.sku}
            maxLength={64}
            onChange={(event) => onChange({ ...values, sku: event.target.value })}
            className={INPUT_CLASS}
          />
        )}
      </Field>
      <Field id={id('ean')} label="EAN" hint="8 ou 13 chiffres." error={errors.ean}>
        {(control) => (
          <input
            {...control}
            value={values.ean}
            inputMode="numeric"
            maxLength={13}
            onChange={(event) => onChange({ ...values, ean: event.target.value })}
            className={INPUT_CLASS}
          />
        )}
      </Field>
      <Field id={id('price')} label="Prix (€)" required error={errors.price}>
        {(control) => (
          <input
            {...control}
            value={values.price}
            inputMode="decimal"
            onChange={(event) => onChange({ ...values, price: event.target.value })}
            className={INPUT_CLASS}
          />
        )}
      </Field>
      <Field id={id('compare')} label="Prix barré (€)" hint="Facultatif." error={errors.compareAt}>
        {(control) => (
          <input
            {...control}
            value={values.compareAt}
            inputMode="decimal"
            onChange={(event) => onChange({ ...values, compareAt: event.target.value })}
            className={INPUT_CLASS}
          />
        )}
      </Field>
      {opening ? (
        <Field
          id={id('stock')}
          label="Stock initial"
          hint="Les changements suivants se font depuis la page Stock."
          error={errors.stock}
        >
          {(control) => (
            <input
              {...control}
              value={values.stock}
              inputMode="numeric"
              onChange={(event) => onChange({ ...values, stock: event.target.value })}
              className={INPUT_CLASS}
            />
          )}
        </Field>
      ) : null}
      <Field id={id('position')} label="Position" hint="Facultatif." error={errors.position}>
        {(control) => (
          <input
            {...control}
            value={values.position}
            inputMode="numeric"
            onChange={(event) => onChange({ ...values, position: event.target.value })}
            className={INPUT_CLASS}
          />
        )}
      </Field>

      {axes.map((axis) => (
        <div key={axis.key} className="flex flex-col gap-4 sm:col-span-2 sm:grid sm:grid-cols-2">
          <Field
            id={id(`axis-${axis.key}`)}
            label={defLabel(axis)}
            hint="Attribut de portée Variante."
            error={errors[`axis:${axis.key}`]}
          >
            {(control) => (
              <ValueControl
                def={axis}
                value={values.axes[axis.key] ?? ''}
                onChange={(value) =>
                  onChange({ ...values, axes: { ...values.axes, [axis.key]: value } })
                }
                control={control}
              />
            )}
          </Field>
          {hasSwatch(axis) ? (
            <Field
              id={id(`swatch-${axis.key}`)}
              label={`Pastille de couleur (${axis.label})`}
              hint="Format #RRGGBB, facultatif."
              error={errors[`swatch:${axis.key}`]}
            >
              {(control) => (
                <input
                  {...control}
                  value={values.swatches[axis.key] ?? ''}
                  placeholder="#RRGGBB"
                  maxLength={7}
                  onChange={(event) =>
                    onChange({
                      ...values,
                      swatches: { ...values.swatches, [axis.key]: event.target.value },
                    })
                  }
                  className={INPUT_CLASS}
                />
              )}
            </Field>
          ) : null}
        </div>
      ))}

      <label className="flex min-h-11 items-center gap-2 text-sm font-bold sm:col-span-2">
        <input
          type="checkbox"
          checked={values.isActive}
          onChange={(event) => onChange({ ...values, isActive: event.target.checked })}
          className="size-5 accent-ink"
        />
        Variante active
      </label>
    </div>
  );
}
