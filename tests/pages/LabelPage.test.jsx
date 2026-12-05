/*
 * Checks how the label route handles matching, missing, and unavailable labels.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { LabelPage } from "../../src/pages/LabelPage.jsx";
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
vi.mock("../../src/pages/NotesPage.jsx", () => ({ NotesPage: ({ label }) => <h2>Notes under {label.name}</h2> }));
const mount = labels => render(<MemoryRouter initialEntries={['/labels/7']}><Routes>
  <Route element={<Outlet context={{ labels }} />}><Route path="/labels/:labelId" element={<LabelPage />} /></Route>
</Routes></MemoryRouter>);

it("resolves a numeric label ID from the URL", async () => {
  // Find the selected label and give it to the notes view.
  mount({ items: [{ id: 7, name: 'Work' }] }); expect(screen.getByRole('heading', { name: 'Notes under Work' })).toBeTruthy();
});

it("shows a loader while labels are unavailable", async () => {
  // Distinguish loading from an unknown label.
  mount({ items: null }); expect(screen.getByRole('status').textContent).toMatch(/loading labels/i);
});

it("shows the retrieval error", async () => {
  // Expose the reason the requested label could not be loaded.
  mount({ items: null, error: 'Offline' }); expect(screen.getByRole('alert').textContent).toBe('Offline');
});

it("reports an unknown label after loading", async () => {
  // Check the empty state if the URL does not match loaded labels.
  mount({ items: [{ id: 8, name: 'Other' }] }); expect(screen.getByRole('heading', { name: 'Label not found' })).toBeTruthy();
});

it("offers navigation back to all notes", async () => {
  // Provide a recovery link from an unknown label.
  mount({ items: [] }); expect(screen.getByRole('link', { name: 'Back to notes' }).getAttribute('href')).toBe('/');
});
