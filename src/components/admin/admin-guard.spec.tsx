// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { AdminGuard } from './admin-guard';

const mocks = vi.hoisted(() => ({
  useSession: vi.fn(),
  ensureSession: vi.fn(),
  replace: vi.fn(),
}));

vi.mock('@/features/auth/session', () => ({
  useSession: mocks.useSession,
  ensureSession: mocks.ensureSession,
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mocks.replace }),
  usePathname: () => '/admin/commandes',
}));

const user = (role: 'ADMIN' | 'CUSTOMER') => ({
  status: 'user' as const,
  user: {
    id: 'u1',
    email: 'camille@exemple.fr',
    role,
    firstName: 'Camille',
    lastName: 'Martin',
    phone: null,
  },
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('AdminGuard', () => {
  it('shows the admin pages to an admin', () => {
    mocks.useSession.mockReturnValue(user('ADMIN'));
    render(<AdminGuard>Contenu admin</AdminGuard>);
    expect(screen.getByText('Contenu admin')).toBeTruthy();
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it('refuses a customer without leaving the page', () => {
    mocks.useSession.mockReturnValue(user('CUSTOMER'));
    render(<AdminGuard>Contenu admin</AdminGuard>);
    expect(screen.getByText('Accès refusé')).toBeTruthy();
    expect(screen.queryByText('Contenu admin')).toBeNull();
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it('sends a visitor to the login page and brings them back', () => {
    mocks.useSession.mockReturnValue({ status: 'out' });
    render(<AdminGuard>Contenu admin</AdminGuard>);
    expect(screen.queryByText('Contenu admin')).toBeNull();
    expect(mocks.replace).toHaveBeenCalledWith('/connexion?next=%2Fadmin%2Fcommandes');
  });
});
