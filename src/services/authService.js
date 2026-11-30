/*
 * Defines the HTTP calls used for Fundoo account and authentication
 * operations.
 */
import { request } from '../utils/apiClient.js';

// Expose this value to the modules that import it.
export const register = (body) => request('/auth/register', { method: 'POST', body });
export const login = (body) => request('/auth/login', { method: 'POST', body });
export const verifyEmail = (token) => request('/auth/verify-email', { method: 'POST', body: { token } });
export const resendVerification = (email) => request('/auth/resend-verification', { method: 'POST', body: { email } });
export const profile = (token, signal) => request('/auth/me', { token, signal });
export const forgotPassword = (email) => request('/auth/forgot-password', { method: 'POST', body: { email } });
export const resetPassword = (token, password) => request('/auth/reset-password', { method: 'POST', body: { token, password } });
export const logout = (token) => request('/auth/logout', { method: 'POST', token });
