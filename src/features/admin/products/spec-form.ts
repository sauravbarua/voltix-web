import type { AttributeDef, AttributeValue } from './schemas';

export type ValueDef = Pick<AttributeDef, 'key' | 'label' | 'type' | 'unit' | 'enumValues'>;

export const TEXT_MAX = 200;

/** "6,1", "6.1" and " 6 100 " are numbers; "6,1,2" and "abc" are not. */
export function parseDecimal(text: string): number | null {
  const clean = text.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(clean)) return null;
  const value = Number(clean);
  return Number.isFinite(value) ? value : null;
}

/** How a stored value appears in a form field. */
export function formatInput(value: AttributeValue): string {
  if (typeof value === 'number') return String(value).replace('.', ',');
  return String(value);
}

export function specInputsOf(
  specs: Readonly<Record<string, AttributeValue>>,
): Record<string, string> {
  return Object.fromEntries(Object.entries(specs).map(([key, value]) => [key, formatInput(value)]));
}

export const defLabel = (def: Pick<AttributeDef, 'label' | 'unit'>): string =>
  def.unit ? `${def.label} (${def.unit})` : def.label;

export type ReadValue = { value: AttributeValue } | { error: string } | null;

/** null = the field is empty. Otherwise the typed value, or why it is refused. */
export function readValue(def: ValueDef, raw: string): ReadValue {
  const text = raw.trim();
  if (text === '') return null;
  switch (def.type) {
    case 'NUMBER': {
      const value = parseDecimal(text);
      return value === null ? { error: 'Saisissez un nombre.' } : { value };
    }
    case 'BOOLEAN':
      if (text === 'true') return { value: true };
      if (text === 'false') return { value: false };
      return { error: 'Choisissez Oui ou Non.' };
    case 'ENUM':
      return def.enumValues?.includes(text)
        ? { value: text }
        : { error: 'Choisissez une valeur de la liste.' };
    case 'TEXT':
      return text.length > TEXT_MAX
        ? { error: `${TEXT_MAX} caractères au maximum.` }
        : { value: text };
  }
}

/** Empty fields are left out, so clearing a field removes the spec. */
export function readSpecs(
  defs: readonly ValueDef[],
  inputs: Readonly<Record<string, string>>,
): { specs: Record<string, AttributeValue>; errors: Record<string, string> } {
  const specs: Record<string, AttributeValue> = {};
  const errors: Record<string, string> = {};
  for (const def of defs) {
    const read = readValue(def, inputs[def.key] ?? '');
    if (read === null) continue;
    if ('error' in read) errors[def.key] = read.error;
    else specs[def.key] = read.value;
  }
  return { specs, errors };
}
