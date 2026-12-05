/*
 * Checks editing, color selection, saving, and dismissing a note.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { NoteEditor } from "../../src/components/NoteEditor.jsx";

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
const mount = (props = {}) => render(<NoteEditor onSave={vi.fn()} onDismiss={vi.fn()} {...props} />);

it("opens a blank editor", async () => {
  // A new note starts with an empty title.
  mount(); expect(screen.getByLabelText('Title').value).toBe('');
});

it("fills existing title and body", async () => {
  // Copy stored fields into the controls when editing.
  mount({ note: { title: 'Roadmap', content: 'Draft' } }); expect(screen.getByLabelText('Title').value).toBe('Roadmap'); expect(screen.getByLabelText('Note', { exact: true }).value).toBe('Draft');
});

it("selects one color at a time", async () => {
  // Changing the swatch clears the previously selected radio.
  mount(); const colors = screen.getAllByRole('radio'); fireEvent.click(colors[1]); expect(colors[1].checked).toBe(true); expect(colors[0].checked).toBe(false);
});

it("submits edited content", async () => {
  // Fill the title and inspect the submitted draft.
  const onSave = vi.fn(); mount({ onSave }); fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Roadmap' } }); fireEvent.click(screen.getByRole('button', { name: 'Save note' })); await waitFor(() => expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ title: 'Roadmap' })));
});

it("dismisses from cancel", async () => {
  // Close the unsubmitted form through its Cancel button.
  const onDismiss = vi.fn(); mount({ onDismiss }); fireEvent.click(screen.getByRole('button', { name: 'Cancel' })); expect(onDismiss).toHaveBeenCalledOnce();
});
