/*
 * Checks the file transport and history operations for workbook imports.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import * as service from "../../src/services/importService.js";
import { request, requestResponse } from "../../src/utils/apiClient.js";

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

it("posts workbook imports to the collection", async () => {
  // Use the multipart POST endpoint with the user's token.
  service.uploadWorkbook('active', new File(['note'], 'notes.xlsx')); expect(request).toHaveBeenCalledWith('/imports', expect.objectContaining({ token: 'active', method: 'POST' }));
});

it("stores the uploaded file in the multipart file field", async () => {
  // Read the actual file name from the request payload.
  service.uploadWorkbook('active', new File(['note'], 'notes.xlsx')); expect(request.mock.calls[0][1].body.get('file').name).toBe('notes.xlsx');
});

it("requests prior imports with cancellation", async () => {
  // Keep the supplied abort signal and token on the request.
  const { signal } = new AbortController(); service.listImports('active', signal); expect(request).toHaveBeenCalledWith('/imports', { token: 'active', signal });
});

it("returns the import result from the HTTP API", async () => {
  // Provide the import operation's response to the upload screen.
  request.mockResolvedValue({ id: 3, status: 'PENDING' }); await expect(service.uploadWorkbook('active', new File(['note'], 'notes.xlsx'))).resolves.toEqual({ id: 3, status: 'PENDING' });
});

it("requests the authenticated template endpoint", async () => {
  // Check that transport failure stops the download after the template request.
  requestResponse.mockRejectedValue(Error('Unavailable')); await expect(service.downloadTemplate('active')).rejects.toThrow('Unavailable'); expect(requestResponse).toHaveBeenCalledWith('/imports/template', { token: 'active' });
});
