/*
 * Checks the shared Fundoo name and decorative mark.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { Brand } from "../../src/components/Brand.jsx";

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


it("shows the full visible brand name", async () => {
  // Read the complete visible product name.
  const { container } = render(<Brand />);
  expect(container.textContent.trim()).toBe('fundoo notes');
});

it("includes one recognizable mark", async () => {
  // Check the logo only contributes one graphical mark.
  const { container } = render(<Brand />);
  expect(container.querySelectorAll('svg')).toHaveLength(1);
});

it("hides the decorative icon from screen readers", async () => {
  // The mark is decorative because the visible text names the brand.
  const { container } = render(<Brand />);
  expect(container.querySelector('svg').getAttribute('aria-hidden')).toBe('true');
});

it("uses an inline root for layout embedding", async () => {
  // Verify the brand can sit alongside other inline content.
  const { container } = render(<p>Open <Brand /></p>);
  expect(container.querySelector('p').lastElementChild.tagName).toBe('SPAN');
});

it("does not add an unwanted link or control", async () => {
  // The brand alone must not introduce keyboard navigation.
  render(<Brand />);
  expect(screen.queryByRole('link')).toBeNull();
  expect(screen.queryByRole('button')).toBeNull();
});
