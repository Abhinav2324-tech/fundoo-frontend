/*
 * Checks the modal's native dialog, controls, and accessibility.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { Modal } from "../../src/components/Modal.jsx";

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
const mount = props => render(<Modal title="Review changes" onDismiss={vi.fn()} {...props}><p>Draft details</p></Modal>);

it("opens the native dialog", async () => {
  // Read the open state of the mounted dialog.
  const { container } = mount(); expect(container.querySelector('dialog').open).toBe(true);
});

it("provides an accessible dialog name", async () => {
  // Resolve the dialog by its title.
  mount(); expect(screen.getByRole('dialog', { name: 'Review changes' })).toBeTruthy();
});

it("shows caller-provided content", async () => {
  // Check the modal renders its child content.
  mount(); expect(screen.getByText('Draft details')).toBeTruthy();
});

it("calls dismissal from the close button", async () => {
  // Trigger the explicit close control.
  const onDismiss = vi.fn(); mount({ onDismiss }); fireEvent.click(screen.getByRole('button', { name: 'Close dialog' })); expect(onDismiss).toHaveBeenCalledOnce();
});

it("disables closing while busy", async () => {
  // Protect pending submissions from the close button.
  mount({ busy: true }); expect(screen.getByRole('button', { name: 'Close dialog' }).disabled).toBe(true);
});
