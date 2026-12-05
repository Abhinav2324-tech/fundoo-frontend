/*
 * Checks controlled search input, clearing, and accessibility.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { SearchBar } from "../../src/components/SearchBar.jsx";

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
const mount = (value, onChange = vi.fn()) => render(<SearchBar value={value} onChange={onChange} />);

it("presents a named search box", async () => {
  // Locate the search input using its role and accessible name.
  mount(''); expect(screen.getByRole('searchbox', { name: 'Search notes' })).toBeTruthy();
});

it("displays the parent query", async () => {
  // Render the controlled input with a query already set.
  mount('Roadmap'); expect(screen.getByRole('searchbox').value).toBe('Roadmap');
});

it("reports new input", async () => {
  // Type a search term and check the parent receives it.
  const onChange = vi.fn(); mount('', onChange); fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'work' } }); expect(onChange).toHaveBeenCalledWith('work');
});

it("clears through its accessible button", async () => {
  // Click the clear control with a populated query.
  const onChange = vi.fn(); mount('work', onChange); fireEvent.click(screen.getByRole('button', { name: 'Clear search' })); expect(onChange).toHaveBeenCalledWith('');
});

it("omits the clear button when idle", async () => {
  // An empty search needs no clear action.
  mount(''); expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
});
