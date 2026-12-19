import type { CreateAttributeInput, UpdateAttributeInput } from './api';
import type { AdminAttribute, AttributeScope, AttributeType } from './schemas';

export const TYPE_LABELS: Record<AttributeType, string> = {
  NUMBER: 'Nombre',
  TEXT: 'Texte',
  BOOLEAN: 'Oui / non',
  ENUM: 'Choix',
};

export const SCOPE_LABELS: Record<AttributeScope, string> = {
  PRODUCT: 'Produit',
  VARIANT: 'Variante',
};

export const MAX_CHOICES = 50;
export const MAX_CHOICE_LENGTH = 60;
const KEY = /^[a-z][a-z0-9_]*$/;

export interface AttributeValues {
  key: string;
  label: string;
  groupLabel: string;
  unit: string;
  type: AttributeType;
  scope: AttributeScope;
  /** One choice per line. */
  choices: string;
  isFilterable: boolean;
  isComparable: boolean;
  isHighlight: boolean;
  /** A number typed in a field. */
  position: string;
}

export const EMPTY_ATTRIBUTE: AttributeValues = {
  key: '',
  label: '',
  groupLabel: '',
  unit: '',
  type: 'TEXT',
  scope: 'PRODUCT',
  choices: '',
  isFilterable: false,
  isComparable: false,
  isHighlight: false,
  position: '0',
};

export type AttributeField = 'key' | 'label' | 'groupLabel' | 'unit' | 'choices' | 'position';
export type AttributeErrors = Partial<Record<AttributeField, string>>;

export const parseChoices = (text: string): string[] =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

export function valuesFromAttribute(attribute: AdminAttribute): AttributeValues {
  return {
    key: attribute.key,
    label: attribute.label,
    groupLabel: attribute.groupLabel,
    unit: attribute.unit ?? '',
    type: attribute.type,
    scope: attribute.scope,
    choices: (attribute.enumValues ?? []).join('\n'),
    isFilterable: attribute.isFilterable,
    isComparable: attribute.isComparable,
    isHighlight: attribute.isHighlight,
    position: String(attribute.position),
  };
}

const isPosition = (text: string): boolean => /^\d+$/.test(text.trim()) && Number(text) <= 10_000;

/** The same rules as the API. The key is only checked when the definition is created. */
export function validateAttribute(values: AttributeValues, editing: boolean): AttributeErrors {
  const errors: AttributeErrors = {};
  const key = values.key.trim();
  if (!editing && (!key || key.length > 40 || !KEY.test(key))) {
    errors.key = 'Commencez par une lettre minuscule, puis minuscules, chiffres ou underscores.';
  }
  if (!values.label.trim()) errors.label = 'Saisissez un libellé.';
  else if (values.label.trim().length > 100)
    errors.label = 'Le libellé ne peut pas dépasser 100 caractères.';
  if (!values.groupLabel.trim()) errors.groupLabel = 'Saisissez un groupe.';
  else if (values.groupLabel.trim().length > 100) {
    errors.groupLabel = 'Le groupe ne peut pas dépasser 100 caractères.';
  }
  if (values.unit.trim().length > 20) errors.unit = 'L’unité ne peut pas dépasser 20 caractères.';
  if (!isPosition(values.position))
    errors.position = 'Saisissez un nombre entier entre 0 et 10 000.';

  if (values.type === 'ENUM') {
    const choices = parseChoices(values.choices);
    if (choices.length === 0) errors.choices = 'Saisissez au moins un choix.';
    else if (choices.length > MAX_CHOICES) errors.choices = `Au plus ${MAX_CHOICES} choix.`;
    else if (choices.some((choice) => choice.length > MAX_CHOICE_LENGTH)) {
      errors.choices = `Chaque choix fait ${MAX_CHOICE_LENGTH} caractères au plus.`;
    } else if (new Set(choices).size !== choices.length) {
      errors.choices = 'Les choix doivent être différents.';
    }
  }
  return errors;
}

export function toCreateAttributeBody(values: AttributeValues): CreateAttributeInput {
  const body: CreateAttributeInput = {
    key: values.key.trim(),
    label: values.label.trim(),
    type: values.type,
    scope: values.scope,
    groupLabel: values.groupLabel.trim(),
    isFilterable: values.isFilterable,
    isComparable: values.isComparable,
    isHighlight: values.isHighlight,
    position: Number(values.position),
  };
  if (values.unit.trim()) body.unit = values.unit.trim();
  if (values.type === 'ENUM') body.enumValues = parseChoices(values.choices);
  return body;
}

export function toUpdateAttributeBody(values: AttributeValues): UpdateAttributeInput {
  const body: UpdateAttributeInput = {
    label: values.label.trim(),
    groupLabel: values.groupLabel.trim(),
    unit: values.unit.trim() || null,
    isFilterable: values.isFilterable,
    isComparable: values.isComparable,
    isHighlight: values.isHighlight,
    position: Number(values.position),
  };
  if (values.type === 'ENUM') body.enumValues = parseChoices(values.choices);
  return body;
}

/** The order of the API: scope, then position, then key. */
export function sortAttributes(attributes: readonly AdminAttribute[]): AdminAttribute[] {
  return [...attributes].sort(
    (a, b) =>
      a.scope.localeCompare(b.scope) || a.position - b.position || a.key.localeCompare(b.key),
  );
}
