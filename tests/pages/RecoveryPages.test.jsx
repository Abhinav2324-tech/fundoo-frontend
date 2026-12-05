/*
 * Checks the email recovery and new-password forms.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { ForgotPasswordPage, ResetPasswordPage } from "../../src/pages/RecoveryPages.jsx";
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom';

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
const mount = (page, path = '/') => render(<MemoryRouter initialEntries={[path]}>{page}</MemoryRouter>);

it("asks for the recovery email address", async () => {
  // Find the recovery email through its visible label.
  mount(<ForgotPasswordPage />); expect(screen.getByLabelText('Email address').type).toBe('email');
});

it("allows a return to sign-in", async () => {
  // Check that account recovery preserves a sign-in link.
  mount(<ForgotPasswordPage />); expect(screen.getByRole('link', { name: 'Back to sign in' }).getAttribute('href')).toBe('/login');
});

it("renders the reset form for a recovery link", async () => {
  // Use a link credential and locate the new-password form.
  mount(<ResetPasswordPage />, '/reset-password#token=test-token'); expect(screen.getByRole('heading', { name: 'Choose a new password' })).toBeTruthy();
});

it("masks the new password by default", async () => {
  // The reset form protects the supplied password from display.
  mount(<ResetPasswordPage />, '/reset-password#token=test-token'); expect(screen.getByLabelText('New password').type).toBe('password');
});

it("requires confirmation of the new password", async () => {
  // Read the separate confirmation control on the form.
  mount(<ResetPasswordPage />, '/reset-password#token=test-token'); expect(screen.getByLabelText('Confirm password').required).toBe(true);
});
