/*
 * Checks public and protected navigation through the application's actual routes.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import AppRoutes from "../../src/router/AppRoutes.jsx";
import { MemoryRouter } from 'react-router-dom';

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
vi.mock("../../src/hooks/useAuth.jsx", () => ({ useAuth: vi.fn() }));
import { useAuth } from "../../src/hooks/useAuth.jsx";

const mount = pathname => render(<MemoryRouter initialEntries={[pathname]}><AppRoutes /></MemoryRouter>);
beforeEach(() => useAuth.mockReturnValue({ user: null, token: null, checkError: '' }));

it("resolves the public sign-in route", async () => {
  // Navigate to login without a session.
  mount('/login');
  expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeTruthy();
});

it("resolves the public registration route", async () => {
  // Open the signup screen using its application route.
  mount('/register');
  expect(screen.getByLabelText('Your name')).toBeTruthy();
});

it("redirects an anonymous workspace request to login", async () => {
  // Open the root workspace route without credentials.
  mount('/');
  expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeTruthy();
});

it("redirects an unknown address through the workspace guard", async () => {
  // Use a missing route and check the fallback reaches sign-in.
  mount('/missing');
  expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeTruthy();
});

it("shows the waiting state while the stored session is checked", async () => {
  // Provide a token while the account profile is still unresolved.
  useAuth.mockReturnValue({ user: null, token: 'checking', checkError: '' });
  mount('/');
  expect(screen.getByRole('status').textContent).toMatch(/opening your notes/i);
});
