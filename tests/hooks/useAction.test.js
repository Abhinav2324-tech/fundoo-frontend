/*
 * Checks the lifecycle of UI actions, including pending state and failures.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { useAction } from "../../src/hooks/useAction.js";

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


it("starts idle", async () => {
  // Read the state before any action has been submitted.
  const { result } = renderHook(useAction);
  expect(result.current.busy).toBe(false);
  expect(result.current.error).toBe('');
});

it("stays busy while the action is pending", async () => {
  // Control when an unresolved operation completes.
  const { result } = renderHook(useAction);
  let finish;
  let operation;
  act(() => { operation = result.current.run(() => new Promise(resolve => { finish = resolve; })); });
  expect(result.current.busy).toBe(true);
  await act(async () => { finish(); await operation; });
  expect(result.current.busy).toBe(false);
});

it("reports a thrown error message", async () => {
  // Reject the request and check both the detail and idle state.
  const { result } = renderHook(useAction);
  await act(() => result.current.run(async () => { throw Error('Try later'); }));
  expect(result.current.error).toBe('Try later');
  expect(result.current.busy).toBe(false);
});

it("uses a fallback for a message-free failure", async () => {
  // Ensure an empty upstream error still yields a readable message.
  const { result } = renderHook(useAction);
  await act(() => result.current.run(async () => { throw Error(); }));
  expect(result.current.error).toMatch(/try again/i);
});

it("clears an old failure when the next action succeeds", async () => {
  // Run a second operation after rejection and inspect the cleared state.
  const { result } = renderHook(useAction);
  await act(() => result.current.run(async () => { throw Error('Offline'); }));
  await act(() => result.current.run(async () => undefined));
  expect(result.current.error).toBe('');
});
