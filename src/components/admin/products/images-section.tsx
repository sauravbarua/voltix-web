'use client';

import { ImageIcon, Trash2, Upload, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/account/confirm-dialog';
import { deleteProductImage, uploadProductImage } from '@/features/admin/products/api';
import { imageFailure } from '@/features/admin/products/errors';
import {
  altError,
  checkImageFile,
  IMAGE_ACCEPT,
  MAX_ALT_LENGTH,
  toImageFormData,
} from '@/features/admin/products/image-form';
import { productImageUrl } from '@/features/admin/products/image-url';
import { adminProductPath } from '@/features/admin/products/paths';
import type { AdminProduct } from '@/features/admin/products/schemas';
import { routes } from '@/lib/routes';
import { INPUT_CLASS } from './field';

type ProductImage = AdminProduct['images'][number];

interface Staged {
  key: number;
  file: File;
  previewUrl: string;
  alt: string;
  variantId: string;
  error: string | null;
  sending: boolean;
}

interface ImagesSectionProps {
  product: AdminProduct;
  onProduct: (product: AdminProduct) => void;
}

const BUTTON =
  'inline-flex h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold disabled:opacity-50';

export function ImagesSection({ product, onProduct }: ImagesSectionProps) {
  const router = useRouter();
  const dropId = useId();
  const keys = useRef(0);
  const urls = useRef(new Set<string>());
  const [staged, setStaged] = useState<Staged[]>([]);
  const [notices, setNotices] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [target, setTarget] = useState<ProductImage | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    const previews = urls.current;
    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const images = [...product.images].sort((a, b) => a.position - b.position);
  const skuOf = (variantId: string | null) =>
    variantId ? (product.variants.find((variant) => variant.id === variantId)?.sku ?? null) : null;

  function addFiles(files: File[]) {
    const accepted: Staged[] = [];
    const refused: string[] = [];
    for (const file of files) {
      const problem = checkImageFile(file);
      if (problem) {
        refused.push(`${file.name} : ${problem}`);
        continue;
      }
      const previewUrl = URL.createObjectURL(file);
      urls.current.add(previewUrl);
      keys.current += 1;
      accepted.push({
        key: keys.current,
        file,
        previewUrl,
        alt: '',
        variantId: '',
        error: null,
        sending: false,
      });
    }
    setNotices(refused);
    if (accepted.length > 0) setStaged((current) => [...current, ...accepted]);
  }

  function unstage(item: Staged) {
    URL.revokeObjectURL(item.previewUrl);
    urls.current.delete(item.previewUrl);
    setStaged((current) => current.filter((other) => other.key !== item.key));
  }

  function patchStaged(
    key: number,
    patch: Partial<Pick<Staged, 'alt' | 'variantId' | 'error' | 'sending'>>,
  ) {
    setStaged((current) =>
      current.map((item) => (item.key === key ? { ...item, ...patch } : item)),
    );
  }

  function onPick(event: ChangeEvent<HTMLInputElement>) {
    addFiles(Array.from(event.target.files ?? []));
    event.target.value = '';
  }

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    addFiles(Array.from(event.dataTransfer.files));
  }

  async function sendAll() {
    const batch = staged;
    if (batch.some((item) => altError(item.alt))) {
      setStaged((current) => current.map((item) => ({ ...item, error: altError(item.alt) })));
      return;
    }
    setUploading(true);
    let saved = product.images;
    let failed = false;
    // One by one: the API takes a single file per request.
    for (const item of batch) {
      patchStaged(item.key, { sending: true, error: null });
      try {
        const created = await uploadProductImage(
          product.id,
          toImageFormData(item.file, { alt: item.alt, variantId: item.variantId || null }),
        );
        saved = [...saved, created];
        onProduct({ ...product, images: saved });
        unstage(item);
      } catch (error) {
        failed = true;
        const failure = imageFailure(error);
        if (failure.kind === 'login') {
          router.replace(
            `${routes.login}?next=${encodeURIComponent(adminProductPath(product.id))}`,
          );
        } else {
          patchStaged(item.key, { sending: false, error: failure.message });
        }
        break;
      }
    }
    setUploading(false);
    if (!failed) toast.success(batch.length > 1 ? 'Images ajoutées.' : 'Image ajoutée.');
  }

  async function confirmDelete() {
    if (!target) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteProductImage(target.id);
    } catch (error) {
      const failure = imageFailure(error);
      // Already gone on the server: the list below is simply updated.
      const gone = failure.kind === 'form' && failure.message.includes('n’existe plus');
      if (!gone) {
        setDeleting(false);
        if (failure.kind === 'login') {
          router.replace(
            `${routes.login}?next=${encodeURIComponent(adminProductPath(product.id))}`,
          );
        } else {
          setDeleteError(failure.message);
        }
        return;
      }
    }
    onProduct({ ...product, images: product.images.filter((image) => image.id !== target.id) });
    setDeleting(false);
    setTarget(null);
    toast.success('Image supprimée.');
  }

  return (
    <section className="rounded-lg border border-line bg-white p-5">
      <h2 className="text-base font-bold">Images</h2>

      <label
        htmlFor={dropId}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`mt-4 flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed px-4 py-8 text-center text-sm ${
          dragging ? 'border-accent bg-soft' : 'border-line'
        }`}
      >
        <Upload aria-hidden="true" className="size-6 text-muted" />
        <span className="font-semibold">Déposez vos images ou cliquez pour parcourir</span>
        <span className="text-muted">JPG, PNG, WebP ou AVIF, 2 Mo maximum</span>
        <input
          id={dropId}
          type="file"
          accept={IMAGE_ACCEPT}
          multiple
          className="sr-only"
          onChange={onPick}
        />
      </label>

      {notices.length > 0 ? (
        <ul className="mt-3 space-y-1 text-sm text-bad-ink" role="alert">
          {notices.map((notice) => (
            <li key={notice}>{notice}</li>
          ))}
        </ul>
      ) : null}

      {staged.length > 0 ? (
        <div className="mt-4 space-y-3">
          <ul className="space-y-3">
            {staged.map((item) => (
              <li key={item.key} className="flex flex-wrap gap-3 rounded-lg border border-line p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.previewUrl}
                  alt=""
                  className="size-20 rounded-md bg-soft object-cover"
                />
                <div className="min-w-48 flex-1 space-y-2">
                  <p className="truncate text-sm font-semibold">{item.file.name}</p>
                  <label className="block text-sm font-medium">
                    Texte alternatif *
                    <input
                      type="text"
                      value={item.alt}
                      maxLength={MAX_ALT_LENGTH}
                      disabled={uploading}
                      onChange={(event) =>
                        patchStaged(item.key, { alt: event.target.value, error: null })
                      }
                      className={`${INPUT_CLASS} mt-1`}
                    />
                  </label>
                  <label className="block text-sm font-medium">
                    Variante associée
                    <select
                      value={item.variantId}
                      disabled={uploading}
                      onChange={(event) => patchStaged(item.key, { variantId: event.target.value })}
                      className={`${INPUT_CLASS} mt-1`}
                    >
                      <option value="">Toutes les variantes</option>
                      {product.variants.map((variant) => (
                        <option key={variant.id} value={variant.id}>
                          {variant.sku}
                        </option>
                      ))}
                    </select>
                  </label>
                  {item.error ? (
                    <p role="alert" className="text-sm text-bad-ink">
                      {item.error}
                    </p>
                  ) : null}
                </div>
                <div className="flex items-start">
                  {item.sending ? (
                    <span className="text-sm text-muted">Envoi…</span>
                  ) : (
                    <button
                      type="button"
                      aria-label={`Retirer ${item.file.name}`}
                      disabled={uploading}
                      onClick={() => unstage(item)}
                      className="inline-flex size-9 items-center justify-center rounded-md hover:bg-soft disabled:opacity-50"
                    >
                      <X aria-hidden="true" className="size-4" />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <button
            type="button"
            disabled={uploading}
            onClick={() => void sendAll()}
            className={`${BUTTON} bg-accent text-white hover:bg-accent-dark`}
          >
            {uploading
              ? 'Envoi…'
              : staged.length > 1
                ? 'Téléverser les images'
                : 'Téléverser l’image'}
          </button>
        </div>
      ) : null}

      {images.length === 0 ? (
        <p className="mt-4 text-sm text-muted">Aucune image pour ce produit.</p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((image, index) => {
            const url = productImageUrl(image.publicId);
            const sku = skuOf(image.variantId);
            return (
              <li key={image.id} className="overflow-hidden rounded-lg border border-line">
                <div className="flex aspect-square items-center justify-center bg-soft">
                  {url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={url} alt={image.alt} className="size-full object-cover" />
                  ) : (
                    <ImageIcon aria-hidden="true" className="size-8 text-muted" />
                  )}
                </div>
                <div className="flex items-start gap-2 p-2">
                  <div className="min-w-0 flex-1 text-xs">
                    <p className="break-words font-medium">{image.alt}</p>
                    <p className="text-muted">{sku ? `Variante ${sku}` : 'Toutes les variantes'}</p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Supprimer l’image ${index + 1}`}
                    onClick={() => {
                      setDeleteError(null);
                      setTarget(image);
                    }}
                    className="inline-flex size-8 shrink-0 items-center justify-center rounded-md hover:bg-soft"
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={target !== null}
        busy={deleting}
        error={deleteError}
        title="Supprimer cette image ?"
        text={target ? `L’image « ${target.alt} » sera retirée de la fiche produit.` : ''}
        confirmLabel="Supprimer"
        onKeep={() => setTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </section>
  );
}
