/*
 * Checks HTTP contracts for managing labels and assigning them to notes.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import * as service from "../../src/services/labelService.js";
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

it("lists labels for the active user", async () => {
  // Pass the token and cancellation signal to the list route.
  const { signal } = new AbortController(); service.getLabels('active', signal); expect(request).toHaveBeenCalledWith('/labels', { token: 'active', signal });
});

it("posts a label name", async () => {
  // Send the submitted name in the JSON body.
  service.createLabel('active', 'Work'); expect(request).toHaveBeenCalledWith('/labels', { token: 'active', method: 'POST', body: { name: 'Work' } });
});

it("renames the selected label", async () => {
  // Send an update to the selected label's address.
  service.renameLabel('active', 7, 'Home'); expect(request).toHaveBeenCalledWith('/labels/7', { token: 'active', method: 'PUT', body: { name: 'Home' } });
});

it("deletes the selected label", async () => {
  // Use the DELETE method on the specified label.
  service.deleteLabel('active', 7); expect(request).toHaveBeenCalledWith('/labels/7', { token: 'active', method: 'DELETE' });
});

it("assigns selected labels to the note", async () => {
  // Keep both label IDs in the assignment body.
  service.assignLabels('active', 4, [7, 8]); expect(request).toHaveBeenCalledWith('/notes/4/labels', { token: 'active', method: 'PUT', body: { labelIds: [7, 8] } });
});
