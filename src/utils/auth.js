import { v4 as uuidv4 } from 'uuid';
import {
  getUsers,
  addUser,
  getSession as getStoredSession,
  setSession,
  clearSession,
} from './storage.js';

/**
 * Attempt to log in with the given credentials.
 * @param {string} username - the username to log in with
 * @param {string} password - the password to log in with
 * @returns {{ success: boolean, session: Object|null, error: string|null }}
 */
export function login(username, password) {
  if (!username || !password) {
    return { success: false, session: null, error: 'Username and password are required' };
  }

  const users = getUsers();
  const user = users.find((u) => u.username === username);

  if (!user) {
    return { success: false, session: null, error: 'User not found' };
  }

  if (user.password !== password) {
    return { success: false, session: null, error: 'Incorrect password' };
  }

  const session = {
    userId: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
  };

  setSession(session);

  return { success: true, session, error: null };
}

/**
 * Register a new user with the given details.
 * @param {{ displayName: string, username: string, password: string }} userObj - user registration data
 * @returns {{ success: boolean, session: Object|null, error: string|null }}
 */
export function register(userObj) {
  const { displayName, username, password } = userObj;

  if (!displayName || displayName.length < 2) {
    return { success: false, session: null, error: 'Display name must be at least 2 characters' };
  }

  if (!username || username.length < 3) {
    return { success: false, session: null, error: 'Username must be at least 3 characters' };
  }

  if (!password || password.length < 4) {
    return { success: false, session: null, error: 'Password must be at least 4 characters' };
  }

  if (username.toLowerCase() === 'admin') {
    return { success: false, session: null, error: 'Username reserved' };
  }

  const users = getUsers();

  if (users.some((u) => u.username === username)) {
    return { success: false, session: null, error: 'Username already exists' };
  }

  const newUser = {
    id: uuidv4(),
    displayName,
    username,
    password,
    role: 'user',
    createdAt: new Date().toISOString(),
  };

  addUser(newUser);

  const session = {
    userId: newUser.id,
    username: newUser.username,
    displayName: newUser.displayName,
    role: newUser.role,
  };

  setSession(session);

  return { success: true, session, error: null };
}

/**
 * Log out the current user by clearing the session.
 */
export function logout() {
  clearSession();
}

/**
 * Get the current session from localStorage.
 * @returns {Object|null} session object or null
 */
export function getSession() {
  return getStoredSession();
}

/**
 * Check if there is an active session.
 * @returns {boolean} true if a session exists
 */
export function isAuthenticated() {
  const session = getStoredSession();
  return session !== null;
}

/**
 * Check if the given session belongs to an admin user.
 * @param {Object|null} session - session object to check
 * @returns {boolean} true if the session user is an admin
 */
export function isAdmin(session) {
  if (!session) {
    return false;
  }
  return session.role === 'admin';
}

/**
 * Check if the given session user is the owner of the given post.
 * @param {Object|null} session - session object to check
 * @param {Object} post - post object to check ownership of
 * @returns {boolean} true if the session user is the post author
 */
export function isOwner(session, post) {
  if (!session || !post) {
    return false;
  }
  return session.userId === post.authorId;
}