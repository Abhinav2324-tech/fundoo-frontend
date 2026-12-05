/*
 * Checks label loading, editing affordances, and note assignments.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { ManageLabelsDialog, LabelNoteDialog } from "../../src/components/LabelDialogs.jsx";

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
const labels = { items: [{ id: 1, name: 'Work' }, { id: 2, name: 'Home' }], refresh: vi.fn() };
const dismiss = vi.fn();

it("shows labels in the management list", async () => {
  // Render two labels and check both can be found.
  render(<ManageLabelsDialog token="active" labels={labels} onDismiss={dismiss} />); expect(screen.getByText('Work')).toBeTruthy(); expect(screen.getByText('Home')).toBeTruthy();
});

it("offers accessible actions for each label", async () => {
  // Find the rename and delete buttons by their label names.
  render(<ManageLabelsDialog token="active" labels={labels} onDismiss={dismiss} />); expect(screen.getByRole('button', { name: 'Rename Work' })).toBeTruthy(); expect(screen.getByRole('button', { name: 'Delete Home' })).toBeTruthy();
});

it("exposes the loading state", async () => {
  // While labels are unavailable, show a status rather than a blank list.
  render(<ManageLabelsDialog token="active" labels={{ items: null }} onDismiss={dismiss} />); expect(screen.getByRole('status').textContent).toMatch(/loading labels/i);
});

it("selects the labels already on the note", async () => {
  // Precheck an assigned label while leaving others available.
  render(<LabelNoteDialog note={{ labels: [labels.items[0]] }} labels={labels} onSave={vi.fn()} onDismiss={dismiss} />); expect(screen.getByRole('checkbox', { name: 'Work' }).checked).toBe(true); expect(screen.getByRole('checkbox', { name: 'Home' }).checked).toBe(false);
});

it("can toggle an assigned label", async () => {
  // Click a checked item and verify that it becomes unchecked.
  render(<LabelNoteDialog note={{ labels: [labels.items[0]] }} labels={labels} onSave={vi.fn()} onDismiss={dismiss} />); const box = screen.getByRole('checkbox', { name: 'Work' }); fireEvent.click(box); expect(box.checked).toBe(false);
});
