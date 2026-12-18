// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { AuthUser } from '@/features/auth/schemas';

import { ProfileForm } from './profile-form';

const user: AuthUser = {
  id: 'u1',
  email: 'camille.martin@exemple.fr',
  role: 'CUSTOMER',
  firstName: 'Camille',
  lastName: 'Martin',
  phone: '+33612345678',
};

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  ensureSession: vi.fn(),
  setSessionUser: vi.fn(),
  updateProfile: vi.fn(),
  session: { current: { status: 'loading' } as { status: string; user?: unknown } },
}));

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: mocks.replace }) }));
vi.mock('@/features/auth/session', () => ({
  useSession: () => mocks.session.current,
  ensureSession: mocks.ensureSession,
  setSessionUser: mocks.setSessionUser,
}));
vi.mock('@/features/account/api', () => ({ updateProfile: mocks.updateProfile }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  mocks.session.current = { status: 'loading' };
});

describe('ProfileForm', () => {
  it('shows the saved details, with the e-mail locked', () => {
    mocks.session.current = { status: 'user', user };
    render(<ProfileForm />);
    expect((screen.getByLabelText(/^Prénom/) as HTMLInputElement).value).toBe('Camille');
    expect((screen.getByLabelText(/^Téléphone/) as HTMLInputElement).value).toBe('06 12 34 56 78');
    expect((screen.getByLabelText(/^E-mail/) as HTMLInputElement).readOnly).toBe(true);
    expect(screen.getByText('Vérifié')).toBeTruthy();
  });

  it('saves the changes and updates the session', async () => {
    mocks.session.current = { status: 'user', user };
    const saved = { ...user, firstName: 'Léa' };
    mocks.updateProfile.mockResolvedValue({ user: saved });
    render(<ProfileForm />);
    fireEvent.change(screen.getByLabelText(/^Prénom/), { target: { value: 'Léa' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    await waitFor(() =>
      expect(mocks.updateProfile).toHaveBeenCalledWith({
        firstName: 'Léa',
        lastName: 'Martin',
        phone: '0612345678',
      }),
    );
    expect(mocks.setSessionUser).toHaveBeenCalledWith(saved);
    expect(await screen.findByText('Vos informations ont été enregistrées.')).toBeTruthy();
  });

  it('refuses an empty first name without calling the API', async () => {
    mocks.session.current = { status: 'user', user };
    render(<ProfileForm />);
    fireEvent.change(screen.getByLabelText(/^Prénom/), { target: { value: ' ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    expect(await screen.findByText('Saisissez votre prénom.')).toBeTruthy();
    expect(mocks.updateProfile).not.toHaveBeenCalled();
  });

  it('sends a signed-out visitor to the sign-in page', async () => {
    mocks.session.current = { status: 'out' };
    render(<ProfileForm />);
    await waitFor(() =>
      expect(mocks.replace).toHaveBeenCalledWith('/connexion?next=%2Fcompte%2Fprofil'),
    );
  });
});
