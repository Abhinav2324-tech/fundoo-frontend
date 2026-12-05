/*
 * Checks frontend HTTP requests, cancellations, and parsed API failures.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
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
function respond(payload, status = 200) {
  const body = payload === null ? null : JSON.stringify(payload);
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(body, { status, headers: { 'Content-Type': 'application/json' } })));
}

it("returns the parsed JSON body", async () => {
  // Resolve a successful response containing a note.
  respond({ title: 'Roadmap' });
  await expect(request('/notes')).resolves.toEqual({ title: 'Roadmap' });
});

it("sends bearer credentials and serializes JSON", async () => {
  // Inspect the method, auth header, and transmitted JSON body.
  respond({ ok: true });
  await request('/notes', { token: 'active', method: 'POST', body: { title: 'Roadmap' } });
  expect(fetch.mock.calls[0][0]).toMatch(/\/notes$/);
  expect(fetch.mock.calls[0][1]).toMatchObject({ method: 'POST', headers: { Authorization: 'Bearer active', 'Content-Type': 'application/json' }, body: '{"title":"Roadmap"}' });
});

it("returns no data for HTTP 204", async () => {
  // A successful empty response should not be parsed as JSON.
  respond(null, 204);
  await expect(request('/notes/1', { method: 'DELETE' })).resolves.toBeNull();
});

it("prefers a field validation failure", async () => {
  // Expose the actionable field detail from the error body.
  respond({ fields: { title: 'Enter a title' }, detail: 'Invalid note' }, 400);
  await expect(request('/notes')).rejects.toThrow('Enter a title');
});

it("raises a notification when the current token expires", async () => {
  // Inspect the token passed to the application-wide event listener.
  respond({ detail: 'Sign in to continue' }, 401);
  const listener = vi.fn();
  window.addEventListener('fundoo:unauthorized', listener, { once: true });
  await expect(request('/notes', { token: 'active' })).rejects.toThrow('Sign in');
  expect(listener.mock.calls[0][0].detail).toBe('active');
});
