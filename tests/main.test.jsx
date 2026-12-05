/*
 * Checks the application entry point and its router and auth-provider wiring.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { StrictMode } from 'react';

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
const parts = vi.hoisted(() => ({
  createRoot: vi.fn(), render: vi.fn(), AuthProvider: vi.fn(), AppRoutes: vi.fn(),
}));
vi.mock('react-dom/client', () => ({ createRoot: parts.createRoot }));
vi.mock("../src/hooks/useAuth.jsx", () => ({ AuthProvider: parts.AuthProvider }));
vi.mock("../src/router/AppRoutes.jsx", () => ({ default: parts.AppRoutes }));
let root;
let element;
beforeEach(async () => {
  vi.resetModules();
  parts.createRoot.mockReturnValue({ render: parts.render });
  root = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'root' }));
  await import("../src/main.jsx");
  element = parts.render.mock.calls[0][0];
});
afterEach(() => root.remove());

it("creates a root on the application container", async () => {
  // Locate the target by its application ID.
  expect(parts.createRoot).toHaveBeenCalledWith(root);
});

it("renders the application once through the root", async () => {
  // Verify bootstrap submits one React element to the root renderer.
  expect(parts.render).toHaveBeenCalledOnce();
});

it("enables strict mode at the application boundary", async () => {
  // Inspect the top-level wrapper submitted to React.
  expect(element.type).toBe(StrictMode);
});

it("installs a browser router above the auth context", async () => {
  // Check the provider order for route-aware account views.
  expect(element.props.children.type).toBe(BrowserRouter);
  expect(element.props.children.props.children.type).toBe(parts.AuthProvider);
});

it("mounts the route tree inside the auth provider", async () => {
  // Check protected routes receive the account context.
  expect(element.props.children.props.children.props.children.type).toBe(parts.AppRoutes);
});
