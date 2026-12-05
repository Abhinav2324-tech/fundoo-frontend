/*
 * Checks reminder input, editing, validation, and clearing.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { ReminderDialog } from "../../src/components/ReminderDialog.jsx";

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
const mount = (note = {}, onSave = vi.fn()) => render(<ReminderDialog note={note} onSave={onSave} onDismiss={vi.fn()} />);

it("opens an empty date field for a new reminder", async () => {
  // A new reminder has no scheduled time.
  mount(); expect(screen.getByLabelText('Date and time').value).toBe('');
});

it("shows an existing reminder as editable", async () => {
  // Use an existing date and check the edit title.
  mount({ reminderAt: '2099-06-01T12:00:00Z' }); expect(screen.getByRole('heading', { name: 'Edit reminder' })).toBeTruthy();
});

it("does not offer clearing before scheduling", async () => {
  // The clear action requires an existing reminder.
  mount(); expect(screen.queryByRole('button', { name: 'Clear reminder' })).toBeNull();
});

it("clears an existing reminder", async () => {
  // Send null when the user requests removal.
  const save = vi.fn(); mount({ reminderAt: '2099-06-01T12:00:00Z' }, save); fireEvent.click(screen.getByRole('button', { name: 'Clear reminder' })); expect(save).toHaveBeenCalledWith(null);
});

it("saves a future date in ISO format", async () => {
  // Submit a local date and check the converted timestamp.
  const save = vi.fn(); mount({}, save); const input = screen.getByLabelText('Date and time'); fireEvent.change(input, { target: { value: '2099-06-01T12:00' } }); fireEvent.submit(input.form); expect(save).toHaveBeenCalledWith(new Date('2099-06-01T12:00').toISOString());
});
