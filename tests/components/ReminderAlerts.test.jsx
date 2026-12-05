/*
 * Checks reminder polling, display, navigation, and dismissal.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { ReminderAlerts } from "../../src/components/ReminderAlerts.jsx";
import { listNotes } from "../../src/services/noteService.js";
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
vi.mock("../../src/services/noteService.js", () => ({ listNotes: vi.fn(), REMINDERS_CHANGED: 'fundoo:reminders-changed' }));
const mount = () => render(<MemoryRouter><ReminderAlerts token="active" accountId={1} /></MemoryRouter>);
beforeEach(() => vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible'));
afterEach(() => vi.restoreAllMocks());
const due = title => [{ id: 1, title, reminderAt: new Date(Date.now() - 5000).toISOString() }];

it("requests the reminder collection", async () => {
  // Poll the reminder endpoint with the signed-in token.
  listNotes.mockResolvedValue([]); mount(); expect(listNotes).toHaveBeenCalledWith('active', expect.objectContaining({ status: 'REMINDERS', signal: expect.any(AbortSignal) }));
});

it("reports the note whose reminder is due", async () => {
  // Display the due reminder's title in the announced region.
  listNotes.mockResolvedValue(due('Roadmap')); mount(); expect((await screen.findByRole('status')).textContent).toContain('Roadmap');
});

it("provides a title for an untitled reminder", async () => {
  // Use a readable fallback for a note with no title.
  listNotes.mockResolvedValue(due('')); mount(); expect(await screen.findByText('Untitled note')).toBeTruthy();
});

it("provides a link to the reminders page", async () => {
  // Inspect the navigation action on a due reminder.
  listNotes.mockResolvedValue(due('Roadmap')); mount(); expect((await screen.findByRole('link', { name: 'View reminders' })).getAttribute('href')).toBe('/reminders');
});

it("dismisses an announced reminder", async () => {
  // Click dismiss and check the alert is removed from the page.
  listNotes.mockResolvedValue(due('Roadmap')); mount(); fireEvent.click(await screen.findByRole('button', { name: 'Dismiss reminder' })); expect(screen.queryByText('Roadmap')).toBeNull();
});
