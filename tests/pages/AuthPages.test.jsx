/*
 * Checks the account forms and their main navigation affordances.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { LoginPage, RegisterPage } from "../../src/pages/AuthPages.jsx";
import { MemoryRouter } from 'react-router-dom';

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

const mount = page => render(<MemoryRouter>{page}</MemoryRouter>);
beforeEach(() => useAuth.mockReturnValue({ user: null, signIn: vi.fn() }));

it("renders an email field for sign-in", async () => {
  // Find the email field by its accessible label.
  mount(<LoginPage />);
  expect(screen.getByLabelText('Email address').type).toBe('email');
});

it("masks the initial sign-in password", async () => {
  // Inspect the credential input before disclosure.
  mount(<LoginPage />);
  expect(screen.getByLabelText('Password').type).toBe('password');
});

it("links the sign-in page to registration", async () => {
  // Check the signup navigation points to the account form.
  mount(<LoginPage />);
  expect(screen.getByRole('link', { name: /create an account/i }).getAttribute('href')).toBe('/register');
});

it("collects a name for a new account", async () => {
  // Verify the account name is a required field.
  mount(<RegisterPage />);
  expect(screen.getByLabelText('Your name').required).toBe(true);
});

it("validates the minimum length of a new password", async () => {
  // Check the form advertises the password length constraint.
  mount(<RegisterPage />);
  expect(screen.getByLabelText('Password').minLength).toBeGreaterThan(0);
});
