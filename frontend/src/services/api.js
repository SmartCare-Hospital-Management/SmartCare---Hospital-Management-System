// ---------------------------------------------------------------------
// All calls to the backend go through this file.
// The backend address comes from VITE_API_URL (.env / Vercel settings).
// ---------------------------------------------------------------------
export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

const TOKEN_KEY = 'smartcare_token';
const USER_KEY = 'smartcare_user';

export const session = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  getUser: () => {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY));
    } catch {
      return null;
    }
  },
  save: (token, user) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
};

export class ApiError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.status = status;
    this.errors = errors || [];
  }
}

function toQuery(params) {
  if (!params) return '';
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '');
  return entries.length ? `?${new URLSearchParams(entries).toString()}` : '';
}

async function request(method, path, body) {
  const headers = { 'Content-Type': 'application/json' };
  const token = session.getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(API_URL + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Please check that the backend is running.', 0);
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // Token expired or invalid -> log out everywhere
    if (response.status === 401 && path !== '/auth/login') {
      session.clear();
      window.dispatchEvent(new Event('smartcare:logout'));
    }
    throw new ApiError(data?.message || `Request failed (${response.status})`, response.status, data?.errors);
  }
  return data;
}

export const api = {
  get: (path, params) => request('GET', path + toQuery(params)),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  del: (path) => request('DELETE', path),
};
