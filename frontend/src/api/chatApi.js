import { SERVER_URL } from '../config';

async function handleResponse(res) {
  let body;
  try {
    body = await res.json();
  } catch {
    throw new Error('Invalid server response');
  }
  if (!res.ok || !body.success) {
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return body.data;
}

/** Fetch chat history. Used on mount / refresh so messages persist. */
export async function fetchMessages({ limit = 50, offset = 0 } = {}) {
  const res = await fetch(`${SERVER_URL}/api/messages?limit=${limit}&offset=${offset}`);
  return handleResponse(res);
}

/** Dummy username-based login. */
export async function login(username) {
  const res = await fetch(`${SERVER_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username }),
  });
  return handleResponse(res);
}
