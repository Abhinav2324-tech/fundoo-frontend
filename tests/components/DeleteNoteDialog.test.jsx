/*
 * Checks permanent deletion confirmation and error feedback.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { DeleteNoteDialog } from "../../src/components/DeleteNoteDialog.jsx";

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
const mount = props => render(<DeleteNoteDialog note={{ title: 'Roadmap' }} onConfirm={vi.fn()} onDismiss={vi.fn()} {...props} />);

it("names the note being deleted", async () => {
  // The confirmation names the selected item.
  mount(); expect(screen.getByText(/Roadmap.*permanently deleted/)).toBeTruthy();
});

it("uses a fallback title for unnamed notes", async () => {
  // The warning still identifies an unnamed note.
  mount({ note: {} }); expect(screen.getByText(/Untitled note/)).toBeTruthy();
});

it("runs deletion only on confirmation", async () => {
  // Click the destructive action and inspect the callback.
  const onConfirm = vi.fn(); mount({ onConfirm }); expect(onConfirm).not.toHaveBeenCalled(); fireEvent.click(screen.getByRole('button', { name: 'Delete note' })); expect(onConfirm).toHaveBeenCalledOnce();
});

it("cancels without deleting", async () => {
  // Check that the Cancel button invokes only dismissal.
  const onDismiss = vi.fn(); const onConfirm = vi.fn(); mount({ onDismiss, onConfirm }); fireEvent.click(screen.getByRole('button', { name: 'Cancel' })); expect(onDismiss).toHaveBeenCalledOnce(); expect(onConfirm).not.toHaveBeenCalled();
});

it("displays a failed deletion", async () => {
  // Show a useful message when the deletion request rejects.
  mount({ onConfirm: async () => { throw Error('Cannot delete'); } }); fireEvent.click(screen.getByRole('button', { name: 'Delete note' })); expect(await screen.findByRole('alert')).toHaveProperty('textContent', 'Cannot delete');
});
