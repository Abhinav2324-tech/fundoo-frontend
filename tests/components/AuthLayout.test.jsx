/*
 * Checks content, password visibility, and form errors on the account layout.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { AuthLayout, FormError, PasswordField } from "../../src/components/AuthLayout.jsx";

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


it("presents the account title and supplied content", async () => {
  // Render the title, description, and caller content together.
  render(<AuthLayout title="Join" description="Create an account"><button>Continue</button></AuthLayout>);
  expect(screen.getByRole('heading', { name: 'Join' })).toBeTruthy();
  expect(screen.getByText('Create an account')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Continue' })).toBeTruthy();
});

it("masks passwords at first", async () => {
  // Check the input uses password mode by default.
  render(<PasswordField />);
  expect(screen.getByLabelText('Password').type).toBe('password');
});

it("switches between showing and hiding a password", async () => {
  // Click both visibility states and check the input type.
  render(<PasswordField label="Secret phrase" />);
  const field = screen.getByLabelText('Secret phrase');
  fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
  expect(field.type).toBe('text');
  fireEvent.click(screen.getByRole('button', { name: 'Hide password' }));
  expect(field.type).toBe('password');
});

it("reports an error to assistive technology", async () => {
  // Find the supplied error through the alert role.
  render(<FormError error="Try again" />);
  expect(screen.getByRole('alert').textContent).toBe('Try again');
});

it("omits an alert for an empty error", async () => {
  // Render the resting state before a request fails.
  render(<FormError error="" />);
  expect(screen.queryByRole('alert')).toBeNull();
});
