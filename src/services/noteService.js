import { request } from '../utils/apiClient.js';

export function listNotes(token, { status = 'ACTIVE', labelId, signal } = {}) {
  const params = new URLSearchParams({ status });
  if (labelId) params.set('labelId', labelId);
  return request('/notes?' + params, { token, signal });
}

export const createNote = (token, body) => request('/notes', { token, method: 'POST', body });
export const editNote = (token, id, body) => request('/notes/' + id, { token, method: 'PUT', body });
export const changeNoteState = (token, id, action) => request('/notes/' + id + '/state', {
  token, method: 'PATCH', body: { action },
});
export const deleteNote = (token, id) => request('/notes/' + id, { token, method: 'DELETE' });
