import type { CreateCategoryInput, UpdateCategoryInput } from './api';

export const NAME_MAX = 100;
export const DESCRIPTION_MAX = 2000;

export interface CategoryValues {
  name: string;
  description: string;
  isActive: boolean;
  /** '' = a top-level category. */
  parentId: string;
}

export type CategoryField = 'name' | 'description' | 'parentId' | 'image';
export type CategoryErrors = Partial<Record<CategoryField, string>>;

export function validateCategory(values: CategoryValues): CategoryErrors {
  const errors: CategoryErrors = {};
  const name = values.name.trim();
  if (!name) errors.name = 'Le nom est obligatoire.';
  else if (name.length > NAME_MAX)
    errors.name = `Le nom ne peut pas dépasser ${NAME_MAX} caractères.`;
  if (values.description.trim().length > DESCRIPTION_MAX) {
    errors.description = `La description ne peut pas dépasser ${DESCRIPTION_MAX} caractères.`;
  }
  return errors;
}

/** The dialog of a new category only asks for a name and a parent. */
export function toCreateBody(values: CategoryValues): CreateCategoryInput {
  const body: CreateCategoryInput = { name: values.name.trim() };
  if (values.parentId) body.parentId = values.parentId;
  return body;
}

export function toUpdateBody(values: CategoryValues): UpdateCategoryInput {
  return {
    name: values.name.trim(),
    description: values.description.trim() || null,
    isActive: values.isActive,
  };
}
