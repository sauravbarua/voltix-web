import { Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import type { Address } from '@/features/checkout/schemas';

interface AddressPickerProps {
  addresses: readonly Address[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAdd: () => void;
  showAdd: boolean;
}

export function AddressPicker({
  addresses,
  selectedId,
  onSelect,
  onAdd,
  showAdd,
}: AddressPickerProps) {
  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="mb-4 font-display text-2xl font-bold text-ink">
        Adresse de livraison
      </legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {addresses.map((address) => (
          <label key={address.id} className="relative block cursor-pointer">
            <input
              type="radio"
              name="shippingAddressId"
              value={address.id}
              checked={address.id === selectedId}
              onChange={() => onSelect(address.id)}
              className="peer sr-only"
            />
            <span className="flex gap-3 rounded-2xl border-[1.5px] border-line bg-white p-4 peer-checked:border-ink peer-checked:bg-page peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">
              <span className="flex flex-col gap-1 text-sm">
                {address.label ? (
                  <span className="text-xs font-semibold uppercase tracking-wide text-neutral-ink">
                    {address.label}
                  </span>
                ) : null}
                <span className="font-semibold text-ink">
                  {address.firstName} {address.lastName}
                </span>
                <span className="text-neutral-ink">
                  {address.line1}
                  {address.line2 ? `, ${address.line2}` : ''}
                  <br />
                  {address.postalCode} {address.city}, France
                  <br />
                  {address.phone}
                </span>
                {address.isDefault ? (
                  <span className="mt-1 w-fit rounded-full bg-soft px-2.5 py-0.5 text-xs font-semibold text-neutral-ink">
                    Adresse par défaut
                  </span>
                ) : null}
              </span>
            </span>
          </label>
        ))}
      </div>
      {showAdd ? (
        <Button variant="outline" size="sm" className="w-fit" onClick={onAdd}>
          <Plus className="size-4" aria-hidden="true" />
          Ajouter une adresse
        </Button>
      ) : null}
    </fieldset>
  );
}
