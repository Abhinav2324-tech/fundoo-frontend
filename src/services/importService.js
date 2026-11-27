import { request, requestResponse } from '../utils/apiClient.js';

export function uploadWorkbook(token, file) {
  const body = new FormData();
  body.set('file', file);
  return request('/imports', { token, method: 'POST', body });
}

export const listImports = (token, signal) => request('/imports', { token, signal });

export async function downloadTemplate(token) {
  const response = await requestResponse('/imports/template', { token });
  const url = URL.createObjectURL(await response.blob());
  const download = document.createElement('a');
  download.href = url;
  download.download = 'fundoo-notes-template.xlsx';
  document.body.append(download);
  download.click();
  download.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
