/*
 * Checks the one-time code fields and controlled email input.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { EmailCodeFields } from "../../src/components/EmailCodeFields.jsx";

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
const mount = onEmailChange => render(<EmailCodeFields email="mira@example.com" onEmailChange={onEmailChange || vi.fn()} />);

it("displays the current email", async () => {
  // Use the controlled address received from the form.
  mount(); expect(screen.getByLabelText('Email address').value).toBe('mira@example.com');
});

it("forwards email changes", async () => {
  // Send the newly typed email back to the parent.
  const update = vi.fn(); mount(update); fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'new@example.com' } }); expect(update).toHaveBeenCalledWith('new@example.com');
});

it("asks mobile keyboards for numeric input", async () => {
  // Read the browser input hint on the code field.
  mount(); expect(screen.getByLabelText('Six-digit code').inputMode).toBe('numeric');
});

it("accepts exactly six digits", async () => {
  // Check the browser's validity state with valid and short inputs.
  mount(); const field = screen.getByLabelText('Six-digit code'); fireEvent.change(field, { target: { value: '123456' } }); expect(field.checkValidity()).toBe(true); fireEvent.change(field, { target: { value: '12345' } }); expect(field.checkValidity()).toBe(false);
});

it("supports one-time-code autofill", async () => {
  // Expose the autofill value supported by browsers.
  mount(); expect(screen.getByLabelText('Six-digit code').autocomplete).toBe('one-time-code');
});
