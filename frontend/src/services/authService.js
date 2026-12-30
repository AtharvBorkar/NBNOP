import { api, USE_MOCK_DATA, storage, simulateDelay } from './api';
import { SAMPLE_USERS } from '../data/sampleData';

/**
 * Auth service for Django backend (project: "attendance", app: "core").
 * Expected endpoints when USE_MOCK_DATA is false:
 *   POST /api/auth/login/   -> { token (or access), user }
 *   POST /api/auth/logout/
 *   GET  /api/auth/me/      -> user object
 */
export async function loginRequest({ username, password }) {
  const trimmedUsername = username.trim();

  if (USE_MOCK_DATA) {
    await simulateDelay(500);
    const matched = SAMPLE_USERS.find(
      (u) =>
        u.username.toLowerCase() === trimmedUsername.toLowerCase() &&
        u.password === password
    );

    if (!matched) {
      const error = new Error('Invalid username or password. Try the demo accounts below.');
      error.code = 'INVALID_CREDENTIALS';
      throw error;
    }

    const { password: _removed, ...safeUser } = matched;
    const token = `mock-token-${safeUser.role}-${safeUser.id}`;
    storage.setSession(token, safeUser);
    return { token, user: safeUser };
  }

  try {
    const { data } = await api.post('/auth/login/', {
      username: trimmedUsername,
      password,
    });
    const token = data.token || data.access;
    const user = data.user;
    storage.setSession(token, user);
    return { token, user };
  } catch (err) {
    const message =
      err.response?.data?.detail ||
      err.response?.data?.message ||
      'Unable to sign in. Please check your credentials and try again.';
    throw new Error(message);
  }
}

export async function logoutRequest() {
  if (!USE_MOCK_DATA) {
    try {
      await api.post('/auth/logout/');
    } catch {
      // Proceed to clear local session even if server logout fails
    }
  }
  storage.clearSession();
}

export async function fetchCurrentUser() {
  if (USE_MOCK_DATA) {
    return storage.getUser();
  }

  const token = storage.getToken();
  if (!token) return null;

  try {
    const { data } = await api.get('/auth/me/');
    storage.setSession(token, data);
    return data;
  } catch {
    storage.clearSession();
    return null;
  }
}

export function getStoredUser() {
  return storage.getUser();
}
