export const IMAGE_TYPES: readonly string[] = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
];
export const IMAGE_ACCEPT = IMAGE_TYPES.join(',');
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const MAX_ALT_LENGTH = 200;

/** The reason a file cannot be uploaded, or null. The API checks the real bytes again. */
export function checkImageFile(file: Pick<File, 'type' | 'size'>): string | null {
  if (!IMAGE_TYPES.includes(file.type))
    return 'format non pris en charge (JPEG, PNG, WebP ou AVIF).';
  if (file.size === 0) return 'le fichier est vide.';
  if (file.size > MAX_IMAGE_BYTES) return 'dépasse 2 Mo.';
  return null;
}

export function altError(alt: string): string | null {
  const length = alt.trim().length;
  if (length === 0) return 'Saisissez le texte alternatif.';
  if (length > MAX_ALT_LENGTH)
    return `Le texte alternatif ne doit pas dépasser ${MAX_ALT_LENGTH} caractères.`;
  return null;
}

export interface ImageDetails {
  alt: string;
  variantId: string | null;
}

/** The multipart body of `POST /admin/products/:id/images`: the file and a JSON `data` field. */
export function toImageFormData(file: File, details: ImageDetails): FormData {
  const data = {
    alt: details.alt.trim(),
    ...(details.variantId ? { variantId: details.variantId } : {}),
  };
  const form = new FormData();
  form.append('image', file);
  form.append('data', JSON.stringify(data));
  return form;
}
