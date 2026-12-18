// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/lib/api/errors';

const api = vi.hoisted(() => ({
  fetchMe: vi.fn(),
  refreshSession: vi.fn(),
  logout: vi.fn(),
}));
vi.mock('./api', () => api);

import { ensureSession, getSession, resetSession } from './session';

const user = {
  id: 'u1',
  email: 'lea@example.fr',
  role: 'CUSTOMER' as const,
  firstName: 'Léa',
  lastName: 'Martin',
  phone: null,
};
const unauthorized = () => new ApiError({ status: 401, code: 'UNAUTHORIZED', message: 'x' });

async function settled() {
  await vi.waitFor(() => expect(getSession().status).not.toBe('loading'));
}

describe('session store', () => {
  beforeEach(() => {
    resetSession();
    window.localStorage.clear();
    vi.clearAllMocks();
  });
  afterEach(() => window.localStorage.clear());

  it('makes no request without the sign-in marker', async () => {
    ensureSession();
    await settled();
    expect(getSession().status).toBe('out');
    expect(api.fetchMe).not.toHaveBeenCalled();
  });

  it('restores the user from /me', async () => {
    window.localStorage.setItem('voltix.session', '1');
    api.fetchMe.mockResolvedValue({ user });
    ensureSession();
    await settled();
    expect(getSession()).toEqual({ status: 'user', user });
    expect(api.refreshSession).not.toHaveBeenCalled();
  });

  it('refreshes once when /me answers 401', async () => {
    window.localStorage.setItem('voltix.session', '1');
    api.fetchMe.mockRejectedValue(unauthorized());
    api.refreshSession.mockResolvedValue({ user });
    ensureSession();
    await settled();
    expect(getSession()).toEqual({ status: 'user', user });
    expect(api.refreshSession).toHaveBeenCalledTimes(1);
  });

  it('signs out and clears the marker when the refresh fails too', async () => {
    window.localStorage.setItem('voltix.session', '1');
    api.fetchMe.mockRejectedValue(unauthorized());
    api.refreshSession.mockRejectedValue(unauthorized());
    ensureSession();
    await settled();
    expect(getSession().status).toBe('out');
    expect(window.localStorage.getItem('voltix.session')).toBeNull();
  });
});
