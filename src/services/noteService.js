import { request } from '../utils/apiClient.js';

export function listNotes(token, { signal } = {}) {
  return request('/notes', { token, signal });
}

export const createNote = (token, body) => request('/notes', { token, method: 'POST', body });
export const editNote = (token, id, body) => request('/notes/' + id, { token, method: 'PUT', body });
