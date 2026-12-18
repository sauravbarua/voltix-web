import { apiCommand, apiRequest } from '@/lib/api/request';
import { googleStartSchema, sessionSchema } from './schemas';

/* Browser calls, through the same-origin proxy: the cookies stay between the browser and the API. */

export const login = (email: string, password: string) =>
  apiRequest('/auth/login', sessionSchema, { method: 'POST', body: { email, password } });

export const refreshSession = () => apiRequest('/auth/refresh', sessionSchema, { method: 'POST' });

export const fetchMe = () => apiRequest('/me', sessionSchema);

export const logout = () => apiCommand('/auth/logout', { method: 'POST' });

export interface SignUpInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export const signUp = (input: SignUpInput) =>
  apiCommand('/auth/sign-up', { method: 'POST', body: { ...input, acceptsTerms: true } });

export const verifyEmail = (email: string, code: string) =>
  apiCommand('/auth/verify-email', { method: 'POST', body: { email, code } });

export const resendVerification = (email: string) =>
  apiCommand('/auth/resend-verification', { method: 'POST', body: { email } });

export const requestPasswordReset = (email: string) =>
  apiCommand('/auth/forgot-password', { method: 'POST', body: { email } });

export const resetPassword = (email: string, code: string, newPassword: string) =>
  apiCommand('/auth/reset-password', { method: 'POST', body: { email, code, newPassword } });

export const startGoogle = (acceptsTerms: boolean) =>
  apiRequest('/auth/google/start', googleStartSchema, { method: 'POST', body: { acceptsTerms } });

export const finishGoogle = (code: string, state: string) =>
  apiRequest('/auth/google/callback', sessionSchema, { method: 'POST', body: { code, state } });
