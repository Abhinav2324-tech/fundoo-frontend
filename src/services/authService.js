import { request } from '../utils/apiClient.js';

export const register = (body) => request('/auth/register', { method: 'POST', body });
export const login = (body) => request('/auth/login', { method: 'POST', body });
export const verifyEmail = (token) => request('/auth/verify-email', { method: 'POST', body: { token } });
export const resendVerification = (email) => request('/auth/resend-verification', { method: 'POST', body: { email } });
export const profile = (token, signal) => request('/auth/me', { token, signal });
export const logout = (token) => request('/auth/logout', { method: 'POST', token });
