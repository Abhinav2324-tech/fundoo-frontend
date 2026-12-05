/*
 * Checks workspace navigation, account details, and sign-out.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { WorkspaceLayout } from "../../src/components/WorkspaceLayout.jsx";
import { MemoryRouter, Route, Routes } from 'react-router-dom';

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

const signOut = vi.fn().mockResolvedValue(undefined);
function mount() {
  useAuth.mockReturnValue({ user: { id: 1, displayName: ' Mira ' }, token: 'active', signOut });
  return render(<MemoryRouter><Routes><Route element={<WorkspaceLayout />}>
    <Route index element={<h1>Workspace contents</h1>} />
  </Route></Routes></MemoryRouter>);
}

it("displays the user name", async () => {
  // Supply a signed-in account and locate its display name.
  mount();
  expect(screen.getByText('Mira')).toBeTruthy();
});

it("derives the avatar initial from the account", async () => {
  // Trim the name and uppercase its first character.
  const { container } = mount();
  expect(container.querySelector('.avatar').textContent).toBe('M');
});

it("links the notes navigation to the workspace root", async () => {
  // Check the accessible navigation link's destination.
  mount();
  expect(screen.getByRole('link', { name: 'Notes', exact: true }).getAttribute('href')).toBe('/');
});

it("renders the nested route inside the layout", async () => {
  // Mount a nested page and locate its heading.
  mount();
  expect(screen.getByRole('heading', { name: 'Workspace contents' })).toBeTruthy();
});

it("calls the context sign-out operation", async () => {
  // Click the workspace account button and check its callback.
  mount();
  fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
  expect(signOut).toHaveBeenCalledOnce();
});
