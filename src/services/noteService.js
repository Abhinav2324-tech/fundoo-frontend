/*
 * Defines the HTTP calls used to read and change notes and their associated
 * state.
 */
import { request } from '../utils/apiClient.js';

// Expose this value to the modules that import it.
export function listNotes(token, { signal } = {}) {
  return request('/notes', { token, signal });
}

export const createNote = (token, body) => request('/notes', { token, method: 'POST', body });
export const editNote = (token, id, body) => request('/notes/' + id, { token, method: 'PUT', body });
