'use client';

import { MapPinOff, Pencil, Plus, RefreshCw, Trash2, TriangleAlert, Star } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

import { AddressForm } from '@/components/checkout/address-form';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { deleteAddress, updateAddress } from '@/features/account/api';
import { fetchAddresses } from '@/features/checkout/api';
import { errorInfo } from '@/features/checkout/errors';
import type { Address } from '@/features/checkout/schemas';
import { formatPhone } from '@/features/orders/display';
import { routes } from '@/lib/routes';

import { AccountBreadcrumb } from './account-breadcrumb';
import { ConfirmDialog } from './confirm-dialog';

type LoadStatus = 'loading' | 'error' | 'ready';
type Mode = { kind: 'none' } | { kind: 'add' } | { kind: 'edit'; id: string };

const LOGIN_HREF = `${routes.login}?next=${encodeURIComponent(routes.addresses)}`;
const streetOf = (address: Address): string =>
  address.line2 ? `${address.line1}, ${address.line2}` : address.line1;

export function AddressBook() {
  const { replace } = useRouter();
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [mode, setMode] = useState<Mode>({ kind: 'none' });
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Address | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  /** Every change reloads the book: the default moves on the server. */
  const reload = useCallback(async (): Promise<boolean> => {
    try {
      setAddresses(await fetchAddresses());
      setStatus('ready');
      return true;
    } catch (error) {
      if (errorInfo(error)?.status === 401) replace(LOGIN_HREF);
      else setStatus((current) => (current === 'ready' ? current : 'error'));
      return false;
    }
  }, [replace]);

  useEffect(() => {
    const controller = new AbortController();
    fetchAddresses(controller.signal)
      .then((items) => {
        if (controller.signal.aborted) return;
        setAddresses(items);
        setStatus('ready');
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (errorInfo(error)?.status === 401) replace(LOGIN_HREF);
        else setStatus('error');
      });
    return () => controller.abort();
  }, [attempt, replace]);

  function retry() {
    setStatus('loading');
    setAttempt((value) => value + 1);
  }

  async function makeDefault(address: Address) {
    setBusyId(address.id);
    try {
      await updateAddress(address.id, { isDefault: true });
      await reload();
      toast.success('Adresse par défaut mise à jour.');
    } catch {
      toast.error('La modification a échoué. Réessayez dans un instant.');
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteAddress(toDelete.id);
      setToDelete(null);
      await reload();
      toast.success('Adresse supprimée.');
    } catch (error) {
      setDeleteError(
        errorInfo(error)?.status === 404
          ? 'Cette adresse n’existe plus.'
          : 'La suppression a échoué. Réessayez dans un instant.',
      );
    } finally {
      setDeleting(false);
    }
  }

  function handleSaved() {
    setMode({ kind: 'none' });
    void reload();
    toast.success('Adresse enregistrée.');
  }

  const showAddForm = mode.kind === 'add' || (status === 'ready' && addresses.length === 0);

  return (
    <div>
      <AccountBreadcrumb current="Adresses" />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold lg:text-4xl">Mes adresses</h1>
        {status === 'ready' && addresses.length > 0 && mode.kind === 'none' ? (
          <Button variant="dark" size="sm" onClick={() => setMode({ kind: 'add' })}>
            <Plus className="size-4" aria-hidden="true" />
            Ajouter une adresse
          </Button>
        ) : null}
      </div>

      {status === 'loading' ? (
        <div
          role="status"
          aria-label="Chargement des adresses"
          className="grid gap-3 sm:grid-cols-2"
        >
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
        </div>
      ) : null}

      {status === 'error' ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 rounded-3xl border border-line bg-white px-6 py-12 text-center"
        >
          <div className="flex size-20 items-center justify-center rounded-2xl bg-bad-bg text-bad-ink">
            <TriangleAlert className="size-9" aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-bold">Impossible de charger vos adresses</h2>
          <p className="max-w-md text-muted">Réessayez dans un instant.</p>
          <Button variant="dark" onClick={retry}>
            <RefreshCw className="size-5" aria-hidden="true" />
            Réessayer
          </Button>
        </div>
      ) : null}

      {status === 'ready' && addresses.length === 0 ? (
        <div
          role="status"
          className="mb-5 flex flex-col items-center gap-3 rounded-3xl border border-line bg-white px-6 py-10 text-center"
        >
          <div className="flex size-16 items-center justify-center rounded-2xl bg-tone-2">
            <MapPinOff className="size-8" aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-bold">Aucune adresse enregistrée</h2>
          <p className="max-w-md text-muted">
            Ajoutez une adresse pour accélérer vos prochaines commandes.
          </p>
        </div>
      ) : null}

      {status === 'ready' && addresses.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {addresses.map((address) =>
            mode.kind === 'edit' && mode.id === address.id ? null : (
              <article
                key={address.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-white p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="text-sm">
                    {address.label ? <p className="font-bold">{address.label}</p> : null}
                    <p className="font-bold">
                      {address.firstName} {address.lastName}
                    </p>
                    <p className="text-muted">
                      {streetOf(address)}
                      <br />
                      {address.postalCode} {address.city}, France
                      <br />
                      {formatPhone(address.phone)}
                    </p>
                  </div>
                  {address.isDefault ? (
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ok-bg px-2.5 py-1 text-[13px] font-bold text-ok-ink">
                      <span className="size-2 rounded-full bg-ok-dot" aria-hidden="true" />
                      Par défaut
                    </span>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-2">
                  {!address.isDefault ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={busyId !== null}
                      loading={busyId === address.id}
                      aria-label={`Définir l’adresse ${streetOf(address)} par défaut`}
                      onClick={() => void makeDefault(address)}
                    >
                      <Star className="size-4" aria-hidden="true" />
                      Définir par défaut
                    </Button>
                  ) : null}
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Modifier l’adresse ${streetOf(address)}`}
                    onClick={() => setMode({ kind: 'edit', id: address.id })}
                  >
                    <Pencil className="size-4" aria-hidden="true" />
                    Modifier
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Supprimer l’adresse ${streetOf(address)}`}
                    onClick={() => {
                      setDeleteError(null);
                      setToDelete(address);
                    }}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                    Supprimer
                  </Button>
                </div>
              </article>
            ),
          )}
        </div>
      ) : null}

      {mode.kind === 'edit' ? (
        <section
          aria-label="Modifier l’adresse"
          className="mt-5 max-w-xl rounded-3xl border border-line bg-white p-6"
        >
          <h2 className="mb-4 font-display text-xl font-bold">Modifier l’adresse</h2>
          <AddressForm
            key={mode.id}
            address={addresses.find((item) => item.id === mode.id)}
            defaultLabel="Adresse par défaut"
            onSaved={handleSaved}
            onCancel={() => setMode({ kind: 'none' })}
          />
        </section>
      ) : null}

      {showAddForm && mode.kind !== 'edit' ? (
        <section
          id="add-address"
          aria-label="Nouvelle adresse"
          className="mt-5 max-w-xl rounded-3xl border border-line bg-white p-6"
        >
          <h2 className="mb-4 font-display text-xl font-bold">Nouvelle adresse</h2>
          <AddressForm
            defaultLabel="Adresse par défaut"
            onSaved={handleSaved}
            onCancel={addresses.length > 0 ? () => setMode({ kind: 'none' }) : undefined}
          />
        </section>
      ) : null}

      <ConfirmDialog
        open={toDelete !== null}
        busy={deleting}
        error={deleteError}
        title="Supprimer cette adresse ?"
        text="Cette adresse sera définitivement supprimée de votre compte. Vos commandes passées ne sont pas modifiées."
        confirmLabel="Supprimer"
        onKeep={() => setToDelete(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
