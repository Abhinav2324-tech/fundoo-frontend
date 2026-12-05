/*
 * Checks the HTTP contracts for registration and session management.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import * as service from "../../src/services/authService.js";
import { request } from "../../src/utils/apiClient.js";

beforeEach(() => {
  // jsdom omits the native dialog method. Supply its open-state effect.
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  }
  // Give each test a fresh browser session and clean spy history.
  sessionStorage.clear();
  localStorage.clear();
  vi.clearAllMocks();
});
afterEach(() => {
  // Unmount the test interface and restore browser globals.
  cleanup();
  vi.unstubAllGlobals();
});
vi.mock("../../src/utils/apiClient.js", () => ({ request: vi.fn() }));

it("posts registration details to the registration endpoint", async () => {
  // Compare the HTTP method and request body.
  const body = { email: 'mira@example.com', displayName: 'Mira', password: 'a long secret' };
  service.register(body);
  expect(request).toHaveBeenCalledWith('/auth/register', { method: 'POST', body });
});

it("posts credentials to the login endpoint", async () => {
  // Check credentials are passed through in the POST body.
  const body = { email: 'mira@example.com', password: 'a long secret' };
  service.login(body);
  expect(request).toHaveBeenCalledWith('/auth/login', { method: 'POST', body });
});

it("can request another verification email", async () => {
  // Send only the email to the resend endpoint.
  service.resendVerification('mira@example.com');
  expect(request).toHaveBeenCalledWith('/auth/resend-verification', { method: 'POST', body: { email: 'mira@example.com' } });
});

it("passes a token and cancellation signal to profile", async () => {
  // Preserve both request inputs for the shared transport.
  const { signal } = new AbortController();
  service.profile('active', signal);
  expect(request).toHaveBeenCalledWith('/auth/me', { token: 'active', signal });
});

it("posts logout for the active token", async () => {
  // Verify the logout endpoint receives the bearer token.
  service.logout('active');
  expect(request).toHaveBeenCalledWith('/auth/logout', { method: 'POST', token: 'active' });
});
