/*
 * Checks the note API URLs, HTTP methods, request bodies, and cancellation.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import * as service from "../../src/services/noteService.js";
import { request } from "../../src/utils/apiClient.js";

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
vi.mock("../../src/utils/apiClient.js", () => ({ request: vi.fn(), requestResponse: vi.fn() }));
beforeEach(() => request.mockResolvedValue({}));

it("lists notes from the notes collection", async () => {
  // The list endpoint always starts at the notes collection.
  service.listNotes('active'); expect(request.mock.calls[0][0]).toMatch(/^[/]notes(?:[?]|$)/);
});

it("passes cancellation to a list request", async () => {
  // Pass an abort signal through the service boundary.
  const { signal } = new AbortController(); service.listNotes('active', { signal }); expect(request.mock.calls[0][1]).toEqual({ token: 'active', signal });
});

it("posts a new note payload", async () => {
  // The collection receives the caller's complete draft.
  const body = { title: 'Roadmap' }; service.createNote('active', body); expect(request).toHaveBeenCalledWith('/notes', { token: 'active', method: 'POST', body });
});

it("updates the selected note with PUT", async () => {
  // The edit URL includes the existing note ID.
  const body = { title: 'Updated' }; service.editNote('active', 44, body); expect(request).toHaveBeenCalledWith('/notes/44', { token: 'active', method: 'PUT', body });
});

it("returns data produced by the transport", async () => {
  // Leave API results available to the requesting screen.
  request.mockResolvedValue([{ id: 1 }]); await expect(service.listNotes('active')).resolves.toEqual([{ id: 1 }]);
});
