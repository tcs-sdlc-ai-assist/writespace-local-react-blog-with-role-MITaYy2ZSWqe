import { describe, it, expect, beforeEach } from 'vitest';
import {
  login,
  register,
  logout,
  getSession,
  isAuthenticated,
  isAdmin,
  isOwner,
} from './auth.js';

describe('auth.js', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('login', () => {
    it('returns success and session for valid admin credentials', () => {
      const result = login('admin', 'admin');
      expect(result.success).toBe(true);
      expect(result.error).toBeNull();
      expect(result.session).not.toBeNull();
      expect(result.session.userId).toBe('u-admin');
      expect(result.session.username).toBe('admin');
      expect(result.session.displayName).toBe('Admin');
      expect(result.session.role).toBe('admin');
    });

    it('stores session in localStorage after successful login', () => {
      login('admin', 'admin');
      const session = getSession();
      expect(session).not.toBeNull();
      expect(session.userId).toBe('u-admin');
    });

    it('returns error when username is empty', () => {
      const result = login('', 'password');
      expect(result.success).toBe(false);
      expect(result.session).toBeNull();
      expect(result.error).toBe('Username and password are required');
    });

    it('returns error when password is empty', () => {
      const result = login('admin', '');
      expect(result.success).toBe(false);
      expect(result.session).toBeNull();
      expect(result.error).toBe('Username and password are required');
    });

    it('returns error when both username and password are empty', () => {
      const result = login('', '');
      expect(result.success).toBe(false);
      expect(result.session).toBeNull();
      expect(result.error).toBe('Username and password are required');
    });

    it('returns error for non-existent user', () => {
      const result = login('nonexistent', 'password');
      expect(result.success).toBe(false);
      expect(result.session).toBeNull();
      expect(result.error).toBe('User not found');
    });

    it('returns error for incorrect password', () => {
      const result = login('admin', 'wrongpassword');
      expect(result.success).toBe(false);
      expect(result.session).toBeNull();
      expect(result.error).toBe('Incorrect password');
    });

    it('logs in a registered user with correct credentials', () => {
      register({ displayName: 'Test User', username: 'testuser', password: 'test1234' });
      logout();

      const result = login('testuser', 'test1234');
      expect(result.success).toBe(true);
      expect(result.session).not.toBeNull();
      expect(result.session.username).toBe('testuser');
      expect(result.session.displayName).toBe('Test User');
      expect(result.session.role).toBe('user');
    });

    it('returns error for registered user with wrong password', () => {
      register({ displayName: 'Test User', username: 'testuser', password: 'test1234' });
      logout();

      const result = login('testuser', 'wrongpass');
      expect(result.success).toBe(false);
      expect(result.error).toBe('Incorrect password');
    });
  });

  describe('register', () => {
    it('registers a new user successfully and sets session', () => {
      const result = register({
        displayName: 'New User',
        username: 'newuser',
        password: 'pass1234',
      });
      expect(result.success).toBe(true);
      expect(result.error).toBeNull();
      expect(result.session).not.toBeNull();
      expect(result.session.username).toBe('newuser');
      expect(result.session.displayName).toBe('New User');
      expect(result.session.role).toBe('user');
    });

    it('stores session after successful registration', () => {
      register({
        displayName: 'New User',
        username: 'newuser',
        password: 'pass1234',
      });
      const session = getSession();
      expect(session).not.toBeNull();
      expect(session.username).toBe('newuser');
    });

    it('returns error for duplicate username', () => {
      register({
        displayName: 'First User',
        username: 'duplicate',
        password: 'pass1234',
      });

      const result = register({
        displayName: 'Second User',
        username: 'duplicate',
        password: 'pass5678',
      });
      expect(result.success).toBe(false);
      expect(result.session).toBeNull();
      expect(result.error).toBe('Username already exists');
    });

    it('returns error when display name is too short', () => {
      const result = register({
        displayName: 'A',
        username: 'validuser',
        password: 'pass1234',
      });
      expect(result.success).toBe(false);
      expect(result.error).toBe('Display name must be at least 2 characters');
    });

    it('returns error when display name is empty', () => {
      const result = register({
        displayName: '',
        username: 'validuser',
        password: 'pass1234',
      });
      expect(result.success).toBe(false);
      expect(result.error).toBe('Display name must be at least 2 characters');
    });

    it('returns error when username is too short', () => {
      const result = register({
        displayName: 'Valid Name',
        username: 'ab',
        password: 'pass1234',
      });
      expect(result.success).toBe(false);
      expect(result.error).toBe('Username must be at least 3 characters');
    });

    it('returns error when username is empty', () => {
      const result = register({
        displayName: 'Valid Name',
        username: '',
        password: 'pass1234',
      });
      expect(result.success).toBe(false);
      expect(result.error).toBe('Username must be at least 3 characters');
    });

    it('returns error when password is too short', () => {
      const result = register({
        displayName: 'Valid Name',
        username: 'validuser',
        password: 'abc',
      });
      expect(result.success).toBe(false);
      expect(result.error).toBe('Password must be at least 4 characters');
    });

    it('returns error when password is empty', () => {
      const result = register({
        displayName: 'Valid Name',
        username: 'validuser',
        password: '',
      });
      expect(result.success).toBe(false);
      expect(result.error).toBe('Password must be at least 4 characters');
    });

    it('returns error when username is "admin" (reserved)', () => {
      const result = register({
        displayName: 'Fake Admin',
        username: 'admin',
        password: 'pass1234',
      });
      expect(result.success).toBe(false);
      expect(result.error).toBe('Username reserved');
    });

    it('returns error when username is "Admin" case-insensitive (reserved)', () => {
      const result = register({
        displayName: 'Fake Admin',
        username: 'Admin',
        password: 'pass1234',
      });
      expect(result.success).toBe(false);
      expect(result.error).toBe('Username reserved');
    });

    it('creates user with role "user" by default', () => {
      const result = register({
        displayName: 'Regular User',
        username: 'regular',
        password: 'pass1234',
      });
      expect(result.success).toBe(true);
      expect(result.session.role).toBe('user');
    });
  });

  describe('logout', () => {
    it('clears the session from localStorage', () => {
      login('admin', 'admin');
      expect(getSession()).not.toBeNull();

      logout();
      expect(getSession()).toBeNull();
    });

    it('does not throw when no session exists', () => {
      expect(() => logout()).not.toThrow();
    });
  });

  describe('getSession', () => {
    it('returns null when no session is set', () => {
      const session = getSession();
      expect(session).toBeNull();
    });

    it('returns session object after login', () => {
      login('admin', 'admin');
      const session = getSession();
      expect(session).not.toBeNull();
      expect(session.userId).toBe('u-admin');
      expect(session.username).toBe('admin');
    });

    it('returns null after logout', () => {
      login('admin', 'admin');
      logout();
      const session = getSession();
      expect(session).toBeNull();
    });
  });

  describe('isAuthenticated', () => {
    it('returns false when no session exists', () => {
      expect(isAuthenticated()).toBe(false);
    });

    it('returns true after login', () => {
      login('admin', 'admin');
      expect(isAuthenticated()).toBe(true);
    });

    it('returns false after logout', () => {
      login('admin', 'admin');
      logout();
      expect(isAuthenticated()).toBe(false);
    });

    it('returns true after registration', () => {
      register({
        displayName: 'New User',
        username: 'newuser',
        password: 'pass1234',
      });
      expect(isAuthenticated()).toBe(true);
    });
  });

  describe('isAdmin', () => {
    it('returns true for admin session', () => {
      const result = login('admin', 'admin');
      expect(isAdmin(result.session)).toBe(true);
    });

    it('returns false for regular user session', () => {
      const result = register({
        displayName: 'Regular User',
        username: 'regular',
        password: 'pass1234',
      });
      expect(isAdmin(result.session)).toBe(false);
    });

    it('returns false for null session', () => {
      expect(isAdmin(null)).toBe(false);
    });

    it('returns false for undefined session', () => {
      expect(isAdmin(undefined)).toBe(false);
    });

    it('returns false for session without role', () => {
      expect(isAdmin({ userId: 'u-1', username: 'test' })).toBe(false);
    });

    it('returns false for session with role "user"', () => {
      expect(isAdmin({ userId: 'u-1', username: 'test', role: 'user' })).toBe(false);
    });
  });

  describe('isOwner', () => {
    it('returns true when session userId matches post authorId', () => {
      const session = { userId: 'u-1', username: 'user1', displayName: 'User 1', role: 'user' };
      const post = { id: 'p-1', title: 'Test', content: 'Content', authorId: 'u-1', authorName: 'User 1', createdAt: '2024-01-01T00:00:00.000Z' };
      expect(isOwner(session, post)).toBe(true);
    });

    it('returns false when session userId does not match post authorId', () => {
      const session = { userId: 'u-1', username: 'user1', displayName: 'User 1', role: 'user' };
      const post = { id: 'p-1', title: 'Test', content: 'Content', authorId: 'u-2', authorName: 'User 2', createdAt: '2024-01-01T00:00:00.000Z' };
      expect(isOwner(session, post)).toBe(false);
    });

    it('returns false when session is null', () => {
      const post = { id: 'p-1', title: 'Test', content: 'Content', authorId: 'u-1', authorName: 'User 1', createdAt: '2024-01-01T00:00:00.000Z' };
      expect(isOwner(null, post)).toBe(false);
    });

    it('returns false when post is null', () => {
      const session = { userId: 'u-1', username: 'user1', displayName: 'User 1', role: 'user' };
      expect(isOwner(session, null)).toBe(false);
    });

    it('returns false when both session and post are null', () => {
      expect(isOwner(null, null)).toBe(false);
    });

    it('returns true for admin user who is also the post author', () => {
      const session = { userId: 'u-admin', username: 'admin', displayName: 'Admin', role: 'admin' };
      const post = { id: 'p-1', title: 'Test', content: 'Content', authorId: 'u-admin', authorName: 'Admin', createdAt: '2024-01-01T00:00:00.000Z' };
      expect(isOwner(session, post)).toBe(true);
    });

    it('returns false for admin user who is not the post author', () => {
      const session = { userId: 'u-admin', username: 'admin', displayName: 'Admin', role: 'admin' };
      const post = { id: 'p-1', title: 'Test', content: 'Content', authorId: 'u-other', authorName: 'Other', createdAt: '2024-01-01T00:00:00.000Z' };
      expect(isOwner(session, post)).toBe(false);
    });
  });
});