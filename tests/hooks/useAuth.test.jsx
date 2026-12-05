/*
 * Checks how the provider restores, stores, and clears account sessions.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { AuthProvider, useAuth } from "../../src/hooks/useAuth.jsx";
import * as auth from "../../src/services/authService.js";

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
vi.mock("../../src/services/authService.js", () => ({ profile: vi.fn(), login: vi.fn(), logout: vi.fn() }));
const account = { id: 1, displayName: 'Mira' };
const sessionKey = 'fundoo.session';
const mount = () => renderHook(useAuth, { wrapper: AuthProvider });

it("starts anonymous without stored credentials", async () => {
  // Confirm a clean browser starts with no authenticated user.
  const { result } = mount();
  expect(result.current.user).toBeNull();
  expect(result.current.token).toBeNull();
});

it("restores a stored session through the profile request", async () => {
  // Mock the profile lookup and wait for the saved session to load.
  sessionStorage.setItem(sessionKey, 'saved');
  auth.profile.mockResolvedValue(account);
  const { result } = mount();
  await waitFor(() => expect(result.current.user).toEqual(account));
  expect(auth.profile).toHaveBeenCalledWith('saved', expect.any(AbortSignal));
});

it("stores the session returned by sign-in", async () => {
  // Resolve login with an account and verify browser storage and context.
  auth.login.mockResolvedValue({ user: account, token: 'new' });
  const { result } = mount();
  await act(() => result.current.signIn({ email: 'mira@example.com' }));
  expect(result.current.user).toEqual(account);
  expect(sessionStorage.getItem(sessionKey)).toBe('new');
});

it("removes the session during sign-out", async () => {
  // Sign out of a known session and check both local and remote effects.
  auth.login.mockResolvedValue({ user: account, token: 'new' });
  auth.logout.mockResolvedValue(null);
  const { result } = mount();
  await act(() => result.current.signIn({ email: 'mira@example.com' }));
  await act(() => result.current.signOut());
  expect(auth.logout).toHaveBeenCalledWith('new');
  expect(sessionStorage.getItem(sessionKey)).toBeNull();
  expect(result.current.user).toBeNull();
});

it("invalidates only the active session", async () => {
  // Notify the provider about an unrelated token, then the active token.
  auth.login.mockResolvedValue({ user: account, token: 'active' });
  const { result } = mount();
  await act(() => result.current.signIn({ email: 'mira@example.com' }));
  act(() => window.dispatchEvent(new CustomEvent('fundoo:unauthorized', { detail: 'other' })));
  expect(result.current.token).toBe('active');
  act(() => window.dispatchEvent(new CustomEvent('fundoo:unauthorized', { detail: 'active' })));
  expect(result.current.token).toBeNull();
});
