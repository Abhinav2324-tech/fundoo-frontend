/*
 * Checks loading, refresh, cancellation, and errors for notes.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { useNotes } from "../../src/hooks/useNotes.js";
import { listNotes } from "../../src/services/noteService.js";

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
vi.mock("../../src/services/noteService.js", () => ({ listNotes: vi.fn() }));
const mount = () => renderHook(() => useNotes('active'));

it("starts with no loaded data", async () => {
  // Hold the request open to inspect its initial state.
  listNotes.mockReturnValue(new Promise(() => {})); const { result } = mount(); expect(result.current.notes).toBeNull();
});

it("exposes retrieved data to callers", async () => {
  // Resolve one item and wait for the state update.
  listNotes.mockResolvedValue([{ id: 7 }]); const { result } = mount(); await waitFor(() => expect(result.current.notes).toEqual([{ id: 7 }]));
});

it("exposes an API error", async () => {
  // Resolve the hook's error state when a request rejects.
  listNotes.mockRejectedValue(Error('Offline')); const { result } = mount(); await waitFor(() => expect(result.current.error).toBe('Offline'));
});

it("refreshes the collection on request", async () => {
  // Trigger a second fetch and observe the refreshed item.
  listNotes.mockResolvedValueOnce([{ id: 1 }]).mockResolvedValueOnce([{ id: 2 }]); const { result } = mount(); await waitFor(() => expect(result.current.notes[0].id).toBe(1)); act(() => result.current.refresh()); await waitFor(() => expect(result.current.notes[0].id).toBe(2));
});

it("cancels the request on unmount", async () => {
  // Unmount while a request is still in progress.
  listNotes.mockReturnValue(new Promise(() => {})); const { unmount } = mount(); const options = listNotes.mock.calls[0][1]; const signal = options.signal || options; unmount(); expect(signal.aborted).toBe(true);
});
