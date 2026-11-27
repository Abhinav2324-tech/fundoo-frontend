import { request } from '../utils/apiClient.js';

export const getLabels = (token, signal) => request('/labels', { token, signal });
export const createLabel = (token, name) => request('/labels', { token, method: 'POST', body: { name } });
export const renameLabel = (token, id, name) => request('/labels/' + id, { token, method: 'PUT', body: { name } });
export const deleteLabel = (token, id) => request('/labels/' + id, { token, method: 'DELETE' });
export const assignLabels = (token, id, labelIds) => request('/notes/' + id + '/labels', {
  token, method: 'PUT', body: { labelIds },
});
