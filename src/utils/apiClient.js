/*
 * Centralizes frontend HTTP requests, response parsing, and API error
 * reporting.
 */
const apiRoot = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

export async function requestResponse(path, { token, body, signal, method = 'GET' } = {}) {
  // Send the request using the supplied options and check the HTTP response status.
  const headers = {};
  if (token) headers.Authorization = 'Bearer ' + token;
  const multipart = body instanceof FormData;
  if (body !== undefined && !multipart) headers['Content-Type'] = 'application/json';

  let response;
  try {
    // Send the request and wait for the HTTP response before processing it.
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
  // Read the response body as JSON before using the returned data.
  const problem = await response.json().catch(() => ({}));
  const firstFieldError = Object.values(problem.fields || {})[0];
  const message = firstFieldError || problem.detail || problem.message || 'The request could not be completed.';
  throw new Error(message);
}

export async function request(path, options) {
  // Use the shared request handling and return the parsed response data.
  const response = await requestResponse(path, options);
  if (response.status === 204 || !response.headers.get('Content-Type')?.includes('json')) return null;
  // Read the response body as JSON before using the returned data.
  return response.json();
}
