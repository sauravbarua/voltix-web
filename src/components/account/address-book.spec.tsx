// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { Address } from '@/features/checkout/schemas';

import { AddressBook } from './address-book';

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  fetchAddresses: vi.fn(),
  createAddress: vi.fn(),
  updateAddress: vi.fn(),
  deleteAddress: vi.fn(),
}));

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: mocks.replace }) }));
vi.mock('@/features/checkout/api', () => ({
  fetchAddresses: mocks.fetchAddresses,
  createAddress: mocks.createAddress,
}));
vi.mock('@/features/account/api', () => ({
  updateAddress: mocks.updateAddress,
  deleteAddress: mocks.deleteAddress,
}));

const home: Address = {
  id: 'a1',
  label: 'Domicile',
  firstName: 'Camille',
  lastName: 'Martin',
  line1: '14 rue des Lilas',
  line2: null,
  postalCode: '75011',
  city: 'Paris',
  country: 'FR',
  phone: '+33612345678',
  isDefault: true,
};
const office: Address = {
  ...home,
  id: 'a2',
  label: 'Bureau',
  line1: '8 avenue Foch',
  line2: '2e étage',
  postalCode: '69006',
  city: 'Lyon',
  isDefault: false,
};

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('AddressBook', () => {
  it('lists the addresses and marks the default one', async () => {
    mocks.fetchAddresses.mockResolvedValue([home, office]);
    render(<AddressBook />);
    expect(await screen.findByText('Par défaut')).toBeTruthy();
    expect(screen.getByText(/8 avenue Foch, 2e étage/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Définir l’adresse 14 rue des Lilas/ })).toBeNull();
  });

  it('makes another address the default, then reloads the book', async () => {
    mocks.fetchAddresses.mockResolvedValueOnce([home, office]);
    mocks.fetchAddresses.mockResolvedValue([
      { ...home, isDefault: false },
      { ...office, isDefault: true },
    ]);
    mocks.updateAddress.mockResolvedValue({ ...office, isDefault: true });
    render(<AddressBook />);
    fireEvent.click(
      await screen.findByRole('button', {
        name: /Définir l’adresse 8 avenue Foch, 2e étage par défaut/,
      }),
    );
    await waitFor(() =>
      expect(mocks.updateAddress).toHaveBeenCalledWith('a2', { isDefault: true }),
    );
    await waitFor(() => expect(mocks.fetchAddresses).toHaveBeenCalledTimes(2));
  });

  it('deletes an address after a confirmation', async () => {
    mocks.fetchAddresses.mockResolvedValue([home, office]);
    mocks.deleteAddress.mockResolvedValue(undefined);
    render(<AddressBook />);
    fireEvent.click(
      await screen.findByRole('button', { name: /Supprimer l’adresse 14 rue des Lilas/ }),
    );
    const dialog = screen.getByRole('alertdialog');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Supprimer' }));
    await waitFor(() => expect(mocks.deleteAddress).toHaveBeenCalledWith('a1'));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
  });

  it('asks for a first address when the book is empty', async () => {
    mocks.fetchAddresses.mockResolvedValue([]);
    render(<AddressBook />);
    expect(await screen.findByText('Aucune adresse enregistrée')).toBeTruthy();
    expect(screen.getByRole('form', { name: 'Nouvelle adresse' })).toBeTruthy();
  });
});
