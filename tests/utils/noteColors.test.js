/*
 * Checks the available note colors used by the editor palette.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { noteColors } from "../../src/utils/noteColors.js";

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


it("uses white as the default note color", async () => {
  // Check the color selected first in the palette.
  expect(noteColors[0].value.toUpperCase()).toBe('#FFFFFF');
});

it("uses full hexadecimal colors", async () => {
  // All supported colors can be passed to the API.
  expect(noteColors.every(({ value }) => /^#[0-9a-f]{6}$/i.test(value))).toBe(true);
});

it("assigns a readable name to every swatch", async () => {
  // The palette needs accessible, non-empty names.
  expect(noteColors.every(({ name }) => name.trim().length > 0)).toBe(true);
});

it("offers distinct named swatches", async () => {
  // Ensure labels can identify individual color choices.
  expect(new Set(noteColors.map(({ name }) => name)).size).toBe(noteColors.length);
});

it("offers multiple distinct color values", async () => {
  // Each alternative radio option must represent another color.
  expect(new Set(noteColors.map(({ value }) => value.toLowerCase())).size).toBe(noteColors.length); expect(noteColors.length).toBeGreaterThan(1);
});
