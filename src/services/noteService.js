import { request } from '../utils/apiClient.js';

export function listNotes(token, { status = 'ACTIVE', labelId, query, signal } = {}) {
  if (status === 'REMINDERS') return request('/notes/reminders', { token, signal });
  const params = new URLSearchParams({ status });
  if (labelId) params.set('labelId', labelId);
  if (query) params.set('q', query);
  return request('/notes?' + params, { token, signal });
}

export const createNote = (token, body) => request('/notes', { token, method: 'POST', body });
export const editNote = (token, id, body) => request('/notes/' + id, { token, method: 'PUT', body });
export const changeNoteState = (token, id, action) => request('/notes/' + id + '/state', {
  token, method: 'PATCH', body: { action },
});
export const deleteNote = (token, id) => request('/notes/' + id, { token, method: 'DELETE' });
export const setReminder = (token, id, at) => request('/notes/' + id + '/reminder', { token, method: 'PUT', body: { at } });
export const clearReminder = (token, id) => request('/notes/' + id + '/reminder', { token, method: 'DELETE' });
