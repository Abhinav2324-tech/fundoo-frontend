const apiRoot = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

export async function requestResponse(path, { token, body, signal, method = 'GET' } = {}) {
  const headers = {};
  if (token) headers.Authorization = 'Bearer ' + token;
  const multipart = body instanceof FormData;
  if (body !== undefined && !multipart) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(apiRoot + path, {
      method, headers, signal, body: body === undefined || multipart ? body : JSON.stringify(body),
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('Could not reach Fundoo Notes. Check your connection and try again.');
  }
  if (response.ok) return response;
  if (token && response.status === 401) {
    window.dispatchEvent(new CustomEvent('fundoo:unauthorized', { detail: token }));
  }
  const problem = await response.json().catch(() => ({}));
  const firstFieldError = Object.values(problem.fields || {})[0];
  const message = firstFieldError || problem.detail || problem.message || 'The request could not be completed.';
  throw new Error(message);
}

export async function request(path, options) {
  const response = await requestResponse(path, options);
  if (response.status === 204 || !response.headers.get('Content-Type')?.includes('json')) return null;
  return response.json();
}
