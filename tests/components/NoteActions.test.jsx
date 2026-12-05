/*
 * Checks note actions across active, pinned, archived, and trashed states.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { NoteActions } from "../../src/components/NoteActions.jsx";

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
function mount(note = {}, props = {}) {
  const onAction = vi.fn();
  const view = render(<NoteActions note={note} onAction={onAction} onDelete={vi.fn()} {...props} />);
  return { ...view, onAction };
}
function open(container) { fireEvent.click(container.querySelector('summary')); }

it("pins an active note", async () => {
  // Click the active note's pin control.
  const { onAction } = mount(); fireEvent.click(screen.getByRole('button', { name: 'Pin note' })); expect(onAction).toHaveBeenCalledWith('PIN');
});

it("unpins a pinned note", async () => {
  // The control changes meaning after a note is pinned.
  const { onAction } = mount({ pinned: true }); fireEvent.click(screen.getByRole('button', { name: 'Unpin note' })); expect(onAction).toHaveBeenCalledWith('UNPIN');
});

it("hides the pin control on archived notes", async () => {
  // Only active notes allow pinning.
  mount({ archived: true }); expect(screen.queryByRole('button', { name: 'Pin note' })).toBeNull();
});

it("restores a trashed note", async () => {
  // Open the menu and select the restore operation.
  const { container, onAction } = mount({ trashed: true }); open(container); fireEvent.click(screen.getByText('Restore note')); expect(onAction).toHaveBeenCalledWith('RESTORE');
});

it("disables active note actions while busy", async () => {
  // Check that a pending request is reflected in the pin control.
  mount({}, { busy: true }); expect(screen.getByRole('button', { name: 'Pin note' }).disabled).toBe(true);
});
