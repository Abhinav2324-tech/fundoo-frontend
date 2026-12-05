/*
 * Checks workbook input, prior results, and template download actions.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { ImportPage } from "../../src/pages/ImportPage.jsx";
import { listImports, downloadTemplate } from "../../src/services/importService.js";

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
vi.mock("../../src/hooks/useAuth.jsx", () => ({ useAuth: vi.fn() }));
import { useAuth } from "../../src/hooks/useAuth.jsx";

vi.mock("../../src/services/importService.js", () => ({ listImports: vi.fn(), downloadTemplate: vi.fn(), uploadWorkbook: vi.fn() }));
beforeEach(() => { useAuth.mockReturnValue({ token: 'active' }); listImports.mockResolvedValue([]); });

it("restricts workbook uploads to the required extension", async () => {
  // Read the allowed file extension from the upload field.
  render(<ImportPage />); expect(screen.getByLabelText('Excel workbook').accept).toBe('.xlsx');
});

it("requests import history for the current account", async () => {
  // Check the API receives the active session and a cancellation signal.
  render(<ImportPage />); expect(listImports).toHaveBeenCalledWith('active', expect.any(AbortSignal));
});

it("reports an empty history", async () => {
  // Resolve an empty history and wait for the corresponding message.
  render(<ImportPage />); expect(await screen.findByText(/imported workbooks will appear here/i)).toBeTruthy();
});

it("shows a completed import's filename and status", async () => {
  // Render an imported job from the history response.
  listImports.mockResolvedValue([{ id: 1, filename: 'notes.xlsx', status: 'COMPLETED', errors: [], importedCount: 2, createdAt: '2026-11-01T12:00:00Z' }]); render(<ImportPage />); expect(await screen.findByText('notes.xlsx')).toBeTruthy(); expect(screen.getByText('Completed')).toBeTruthy();
});

it("downloads the template for the active account", async () => {
  // Click the template action and verify the authenticated service call.
  render(<ImportPage />); fireEvent.click(screen.getByRole('button', { name: 'Download template' })); expect(downloadTemplate).toHaveBeenCalledWith('active');
});
