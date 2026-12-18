// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/lib/api/errors';

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  login: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mocks.replace, push: vi.fn(), refresh: vi.fn() }),
}));
vi.mock('@/features/auth/api', () => ({
  login: mocks.login,
  fetchMe: vi.fn(),
  refreshSession: vi.fn(),
  logout: vi.fn(),
  startGoogle: vi.fn(),
}));

import { resetSession } from '@/features/auth/session';
import { LoginForm } from './login-form';

const user = {
  id: 'u1',
  email: 'lea@example.fr',
  role: 'CUSTOMER' as const,
  firstName: 'Léa',
  lastName: 'Martin',
  phone: null,
};

function fill() {
  fireEvent.change(screen.getByLabelText(/^E-mail/), { target: { value: 'lea@example.fr' } });
  fireEvent.change(screen.getByLabelText(/^Mot de passe/), { target: { value: 'secret-123' } });
  fireEvent.click(screen.getByRole('button', { name: 'Se connecter' }));
}

describe('LoginForm', () => {
  beforeEach(() => {
    resetSession();
    window.localStorage.clear();
    vi.clearAllMocks();
  });
  afterEach(() => cleanup());

  it('asks for the missing fields without calling the API', () => {
    render(<LoginForm next="/" />);
    fireEvent.click(screen.getByRole('button', { name: 'Se connecter' }));
    expect(screen.getByText('Saisissez votre adresse e-mail.')).toBeTruthy();
    expect(screen.getByText('Saisissez votre mot de passe.')).toBeTruthy();
    expect(mocks.login).not.toHaveBeenCalled();
  });

  it('shows the banner for wrong credentials', async () => {
    mocks.login.mockRejectedValue(
      new ApiError({ status: 401, code: 'UNAUTHORIZED', message: 'x' }),
    );
    render(<LoginForm next="/" />);
    fill();
    expect(await screen.findByText('E-mail ou mot de passe incorrect.')).toBeTruthy();
  });

  it('offers to verify an unverified address', async () => {
    mocks.login.mockRejectedValue(
      new ApiError({ status: 403, code: 'EMAIL_NOT_VERIFIED', message: 'x' }),
    );
    render(<LoginForm next="/" />);
    fill();
    const link = await screen.findByRole('link', { name: 'Vérifier' });
    expect(link.getAttribute('href')).toContain('/verification-email?email=lea%40example.fr');
  });

  it('goes to the next page after a successful sign-in', async () => {
    mocks.login.mockResolvedValue({ user });
    render(<LoginForm next="/produits/x" />);
    fill();
    await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith('/produits/x'));
  });
});
