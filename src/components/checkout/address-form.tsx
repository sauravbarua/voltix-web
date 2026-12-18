'use client';

import { useState, type FormEvent } from 'react';

import { updateAddress } from '@/features/account/api';
import { addressFormFrom, toAddressPatch } from '@/features/account/validation';
import { Button } from '@/components/ui/button';
import { createAddress } from '@/features/checkout/api';
import { addressSaveError } from '@/features/checkout/errors';
import type { Address } from '@/features/checkout/schemas';
import {
  ADDRESS_FIELDS,
  ADDRESS_MESSAGES,
  emptyAddressForm,
  toAddressBody,
  validateAddress,
  type AddressErrors,
  type AddressField,
  type AddressFormValues,
} from '@/features/checkout/validation';

import { TextInput } from './text-input';

interface AddressFormProps {
  /** Present when editing an existing address. */
  address?: Address | undefined;
  onSaved: (address: Address) => void;
  onCancel?: (() => void) | undefined;
  defaultLabel?: string;
}

export function AddressForm({
  address,
  onSaved,
  onCancel,
  defaultLabel = 'Utiliser comme adresse par défaut',
}: AddressFormProps) {
  const [values, setValues] = useState<AddressFormValues>(() =>
    address ? addressFormFrom(address) : emptyAddressForm,
  );
  const [errors, setErrors] = useState<AddressErrors>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const set = (field: AddressField) => (value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    const found = validateAddress(values);
    const invalid = ADDRESS_FIELDS.filter((field) => found[field]);
    setErrors(found);
    if (invalid.length > 0) {
      const count = invalid.length;
      setBanner(
        `Le formulaire contient ${count} erreur${count > 1 ? 's' : ''}. Corrigez les champs signalés.`,
      );
      document.getElementById(`address-${invalid[0]}`)?.focus();
      return;
    }
    setBanner(null);
    setSubmitting(true);
    try {
      const saved = address
        ? await updateAddress(address.id, toAddressPatch(values, address))
        : await createAddress(toAddressBody(values));
      onSaved(saved);
    } catch (error) {
      const failure = addressSaveError(error);
      const serverErrors: AddressErrors = {};
      for (const field of failure.fields) serverErrors[field] = ADDRESS_MESSAGES[field];
      setErrors(serverErrors);
      setBanner(failure.message);
      setSubmitting(false);
    }
  }

  const locked = address?.isDefault === true;

  return (
    <form
      noValidate
      aria-label={address ? 'Modifier l’adresse' : 'Nouvelle adresse'}
      onSubmit={(event) => void handleSubmit(event)}
      className="flex flex-col gap-4"
    >
      {banner ? (
        <p
          role="alert"
          className="rounded-xl bg-bad-bg px-4 py-3 text-sm font-semibold text-bad-ink"
        >
          {banner}
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput
          id="address-firstName"
          label="Prénom"
          required
          autoComplete="given-name"
          value={values.firstName}
          onChange={set('firstName')}
          error={errors.firstName}
        />
        <TextInput
          id="address-lastName"
          label="Nom"
          required
          autoComplete="family-name"
          value={values.lastName}
          onChange={set('lastName')}
          error={errors.lastName}
        />
      </div>
      <TextInput
        id="address-label"
        label="Libellé"
        optional
        counter
        maxLength={50}
        placeholder="Domicile, Bureau…"
        autoComplete="off"
        value={values.label}
        onChange={set('label')}
        error={errors.label}
      />
      <TextInput
        id="address-line1"
        label="Adresse"
        required
        autoComplete="address-line1"
        placeholder="Numéro et nom de rue"
        value={values.line1}
        onChange={set('line1')}
        error={errors.line1}
      />
      <TextInput
        id="address-line2"
        label="Complément d’adresse"
        optional
        autoComplete="address-line2"
        placeholder="Bâtiment, étage, digicode"
        value={values.line2}
        onChange={set('line2')}
        error={errors.line2}
      />
      <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
        <TextInput
          id="address-postalCode"
          label="Code postal"
          required
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={5}
          value={values.postalCode}
          onChange={set('postalCode')}
          error={errors.postalCode}
        />
        <TextInput
          id="address-city"
          label="Ville"
          required
          autoComplete="address-level2"
          value={values.city}
          onChange={set('city')}
          error={errors.city}
        />
      </div>
      <TextInput
        id="address-country"
        label="Pays"
        readOnly
        value="France"
        hint="Livraison en France uniquement."
        onChange={() => undefined}
      />
      <TextInput
        id="address-phone"
        label="Téléphone"
        required
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="06 12 34 56 78"
        hint="Pour le transporteur."
        value={values.phone}
        onChange={set('phone')}
        error={errors.phone}
      />
      <label className="flex items-center gap-3 text-sm text-ink">
        <input
          type="checkbox"
          checked={values.isDefault}
          disabled={locked}
          onChange={(event) =>
            setValues((current) => ({ ...current, isDefault: event.target.checked }))
          }
          className="size-4 accent-ink"
        />
        {defaultLabel}
      </label>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="dark" loading={submitting}>
          Enregistrer l’adresse
        </Button>
        {onCancel ? (
          <Button variant="ghost" onClick={onCancel} disabled={submitting}>
            Annuler
          </Button>
        ) : null}
      </div>
    </form>
  );
}
