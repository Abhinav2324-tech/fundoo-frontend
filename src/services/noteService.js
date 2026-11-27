import { request } from '../utils/apiClient.js';

export function listNotes(token, { status = 'ACTIVE', signal } = {}) {
  return request('/notes?status=' + status, { token, signal });
}

export const createNote = (token, body) => request('/notes', { token, method: 'POST', body });
export const editNote = (token, id, body) => request('/notes/' + id, { token, method: 'PUT', body });
export const changeNoteState = (token, id, action) => request('/notes/' + id + '/state', {
  token, method: 'PATCH', body: { action },
});
export const deleteNote = (token, id) => request('/notes/' + id, { token, method: 'DELETE' });
