/*
 * Checks note-loading states, persisted view controls, and opening the editor.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { NotesPage } from "../../src/pages/NotesPage.jsx";
import { useNotes } from "../../src/hooks/useNotes.js";
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom';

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

vi.mock("../../src/hooks/useNotes.js", () => ({ useNotes: vi.fn() }));
function mount(result) {
  useAuth.mockReturnValue({ token: 'active' });
  useNotes.mockReturnValue({ notes: [], error: '', refresh: vi.fn(), ...result });
  return render(<MemoryRouter><Routes><Route element={<Outlet context={{ labels: { items: [], revision: 0 } }} />}>
    <Route index element={<NotesPage />} />
  </Route></Routes></MemoryRouter>);
}

it("shows the active notes page", async () => {
  // Open the normal workspace and locate its heading.
  mount(); expect(screen.getByRole('heading', { name: 'Your notes' })).toBeTruthy();
});

it("shows a loading status during retrieval", async () => {
  // The loading state provides screen-reader feedback.
  mount({ notes: null }); expect(screen.getByRole('status').textContent).toMatch(/loading notes/i);
});

it("shows the empty collection state", async () => {
  // An empty successful response shows an invitation to create notes.
  mount(); expect(screen.getByRole('heading', { name: 'No notes yet' })).toBeTruthy();
});

it("switches the layout and remembers the choice", async () => {
  // Toggle to the list view and inspect its pressed state and stored preference.
  mount(); const control = screen.getByRole('button', { name: 'List view' }); fireEvent.click(control); expect(control.getAttribute('aria-pressed')).toBe('true'); expect(localStorage.getItem('fundoo.layout')).toBe('list');
});

it("opens the editor for a new note", async () => {
  // Choose the New note button to open a blank editor.
  mount(); fireEvent.click(screen.getByRole('button', { name: 'New note' })); expect(screen.getByRole('dialog', { name: 'New note' })).toBeTruthy();
});
