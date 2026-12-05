/*
 * Checks note content, fallback title, and card activation.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { NoteCard } from "../../src/components/NoteCard.jsx";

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
const data = { id: 7, title: 'Roadmap', content: 'Review next steps', color: '#FFFFFF', updatedAt: '2026-11-01T12:00:00Z' };
const mount = (note = data, onEdit = vi.fn()) => render(<NoteCard note={note} onEdit={onEdit} />);

it("uses the note title as visible text", async () => {
  // Locate the title from a populated note.
  mount(); expect(screen.getByText('Roadmap')).toBeTruthy();
});

it("uses a fallback for a titleless note", async () => {
  // Render an empty title and check the public fallback.
  mount({ ...data, title: '' }); expect(screen.getByText('Untitled note')).toBeTruthy();
});

it("renders the note body", async () => {
  // Check the card previews the stored content.
  mount(); expect(screen.getByText('Review next steps')).toBeTruthy();
});

it("omits the preview for an empty body", async () => {
  // Use an empty body and check the card avoids an empty preview.
  const { container } = mount({ ...data, content: '' }); expect(container.querySelector('.note-card-body')).toBeNull();
});

it("opens the selected note", async () => {
  // Click the note and verify the exact note reaches the editor callback.
  const onEdit = vi.fn(); mount(data, onEdit); fireEvent.click(screen.getByText('Roadmap')); expect(onEdit).toHaveBeenCalledWith(data);
});
