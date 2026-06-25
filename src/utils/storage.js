const USERS_KEY = 'writespace_users';
const POSTS_KEY = 'writespace_posts';
const SESSION_KEY = 'writespace_session';

const ADMIN_USER = {
  id: 'u-admin',
  displayName: 'Admin',
  username: 'admin',
  password: 'admin',
  role: 'admin',
  createdAt: '2024-01-01T00:00:00.000Z',
};

/**
 * Safely parse JSON from localStorage.
 * @param {string} key - localStorage key
 * @param {*} fallback - fallback value if parsing fails
 * @returns {*} parsed value or fallback
 */
function safeGetItem(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      return fallback;
    }
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * Safely stringify and set a value in localStorage.
 * @param {string} key - localStorage key
 * @param {*} value - value to store
 */
function safeSetItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // localStorage unavailable or quota exceeded — silently fail
  }
}

/**
 * Ensures the hard-coded admin user exists in the users list.
 */
function ensureAdminUser() {
  const users = safeGetItem(USERS_KEY, []);
  const adminExists = users.some((u) => u.username === 'admin');
  if (!adminExists) {
    users.push(ADMIN_USER);
    safeSetItem(USERS_KEY, users);
  }
}

// Initialize admin on module load
ensureAdminUser();

/**
 * Get all users from localStorage.
 * @returns {Array<Object>} array of user objects
 */
export function getUsers() {
  ensureAdminUser();
  return safeGetItem(USERS_KEY, []);
}

/**
 * Add a new user to localStorage.
 * @param {Object} userObj - user object to add
 */
export function addUser(userObj) {
  const users = getUsers();
  users.push(userObj);
  safeSetItem(USERS_KEY, users);
}

/**
 * Delete a user from localStorage by id.
 * @param {string} userId - id of the user to delete
 */
export function deleteUser(userId) {
  const users = getUsers();
  const filtered = users.filter((u) => u.id !== userId);
  safeSetItem(USERS_KEY, filtered);
}

/**
 * Get all posts from localStorage.
 * @returns {Array<Object>} array of post objects
 */
export function getPosts() {
  return safeGetItem(POSTS_KEY, []);
}

/**
 * Add a new post to localStorage.
 * @param {Object} postObj - post object to add
 */
export function addPost(postObj) {
  const posts = getPosts();
  posts.push(postObj);
  safeSetItem(POSTS_KEY, posts);
}

/**
 * Update an existing post in localStorage.
 * @param {Object} postObj - post object with updated fields (must include id)
 */
export function updatePost(postObj) {
  const posts = getPosts();
  const updated = posts.map((p) => (p.id === postObj.id ? { ...p, ...postObj } : p));
  safeSetItem(POSTS_KEY, updated);
}

/**
 * Delete a post from localStorage by id.
 * @param {string} postId - id of the post to delete
 */
export function deletePost(postId) {
  const posts = getPosts();
  const filtered = posts.filter((p) => p.id !== postId);
  safeSetItem(POSTS_KEY, filtered);
}

/**
 * Get the current session from localStorage.
 * @returns {Object|null} session object or null
 */
export function getSession() {
  return safeGetItem(SESSION_KEY, null);
}

/**
 * Set the current session in localStorage.
 * @param {Object} sessionObj - session object to store
 */
export function setSession(sessionObj) {
  safeSetItem(SESSION_KEY, sessionObj);
}

/**
 * Clear the current session from localStorage.
 */
export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // localStorage unavailable — silently fail
  }
}