import { describe, it, expect, beforeEach } from 'vitest';
import {
  getUsers,
  addUser,
  deleteUser,
  getPosts,
  addPost,
  updatePost,
  deletePost,
  getSession,
  setSession,
  clearSession,
} from './storage.js';

describe('storage.js', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('getUsers', () => {
    it('returns an array containing the hard-coded admin user when no users exist', () => {
      const users = getUsers();
      expect(Array.isArray(users)).toBe(true);
      const admin = users.find((u) => u.username === 'admin');
      expect(admin).toBeDefined();
      expect(admin.id).toBe('u-admin');
      expect(admin.role).toBe('admin');
      expect(admin.displayName).toBe('Admin');
    });

    it('returns users including previously added users', () => {
      const newUser = {
        id: 'u-test-1',
        displayName: 'Test User',
        username: 'testuser',
        password: 'pass',
        role: 'user',
        createdAt: '2024-06-01T00:00:00.000Z',
      };
      addUser(newUser);
      const users = getUsers();
      expect(users.length).toBeGreaterThanOrEqual(2);
      const found = users.find((u) => u.id === 'u-test-1');
      expect(found).toBeDefined();
      expect(found.username).toBe('testuser');
    });

    it('handles corrupted localStorage data gracefully and re-initializes admin', () => {
      localStorage.setItem('writespace_users', 'not-valid-json');
      const users = getUsers();
      expect(Array.isArray(users)).toBe(true);
      // Should fall back to empty array and then ensure admin exists
      const admin = users.find((u) => u.username === 'admin');
      expect(admin).toBeDefined();
    });
  });

  describe('addUser', () => {
    it('adds a new user to the users list', () => {
      const user = {
        id: 'u-new',
        displayName: 'New User',
        username: 'newuser',
        password: '1234',
        role: 'user',
        createdAt: '2024-06-15T00:00:00.000Z',
      };
      addUser(user);
      const users = getUsers();
      const found = users.find((u) => u.id === 'u-new');
      expect(found).toBeDefined();
      expect(found.displayName).toBe('New User');
    });

    it('does not remove existing users when adding a new one', () => {
      const user1 = {
        id: 'u-1',
        displayName: 'User One',
        username: 'userone',
        password: 'pass',
        role: 'user',
        createdAt: '2024-01-01T00:00:00.000Z',
      };
      const user2 = {
        id: 'u-2',
        displayName: 'User Two',
        username: 'usertwo',
        password: 'pass',
        role: 'user',
        createdAt: '2024-01-02T00:00:00.000Z',
      };
      addUser(user1);
      addUser(user2);
      const users = getUsers();
      expect(users.find((u) => u.id === 'u-1')).toBeDefined();
      expect(users.find((u) => u.id === 'u-2')).toBeDefined();
    });
  });

  describe('deleteUser', () => {
    it('removes a user by id', () => {
      const user = {
        id: 'u-delete-me',
        displayName: 'Delete Me',
        username: 'deleteme',
        password: 'pass',
        role: 'user',
        createdAt: '2024-03-01T00:00:00.000Z',
      };
      addUser(user);
      let users = getUsers();
      expect(users.find((u) => u.id === 'u-delete-me')).toBeDefined();

      deleteUser('u-delete-me');
      users = getUsers();
      expect(users.find((u) => u.id === 'u-delete-me')).toBeUndefined();
    });

    it('does not affect other users when deleting one', () => {
      const user1 = {
        id: 'u-keep',
        displayName: 'Keep',
        username: 'keep',
        password: 'pass',
        role: 'user',
        createdAt: '2024-01-01T00:00:00.000Z',
      };
      const user2 = {
        id: 'u-remove',
        displayName: 'Remove',
        username: 'remove',
        password: 'pass',
        role: 'user',
        createdAt: '2024-01-02T00:00:00.000Z',
      };
      addUser(user1);
      addUser(user2);
      deleteUser('u-remove');
      const users = getUsers();
      expect(users.find((u) => u.id === 'u-keep')).toBeDefined();
      expect(users.find((u) => u.id === 'u-remove')).toBeUndefined();
    });

    it('does nothing when deleting a non-existent user id', () => {
      const beforeCount = getUsers().length;
      deleteUser('u-nonexistent');
      const afterCount = getUsers().length;
      expect(afterCount).toBe(beforeCount);
    });
  });

  describe('getPosts', () => {
    it('returns an empty array when no posts exist', () => {
      const posts = getPosts();
      expect(Array.isArray(posts)).toBe(true);
      expect(posts.length).toBe(0);
    });

    it('handles corrupted localStorage data gracefully', () => {
      localStorage.setItem('writespace_posts', '{broken');
      const posts = getPosts();
      expect(Array.isArray(posts)).toBe(true);
      expect(posts.length).toBe(0);
    });
  });

  describe('addPost', () => {
    it('adds a new post to the posts list', () => {
      const post = {
        id: 'p-1',
        title: 'Test Post',
        content: 'Hello world',
        authorId: 'u-admin',
        authorName: 'Admin',
        createdAt: '2024-06-01T00:00:00.000Z',
      };
      addPost(post);
      const posts = getPosts();
      expect(posts.length).toBe(1);
      expect(posts[0].id).toBe('p-1');
      expect(posts[0].title).toBe('Test Post');
    });

    it('appends multiple posts without overwriting', () => {
      const post1 = {
        id: 'p-1',
        title: 'First',
        content: 'Content 1',
        authorId: 'u-admin',
        authorName: 'Admin',
        createdAt: '2024-01-01T00:00:00.000Z',
      };
      const post2 = {
        id: 'p-2',
        title: 'Second',
        content: 'Content 2',
        authorId: 'u-admin',
        authorName: 'Admin',
        createdAt: '2024-01-02T00:00:00.000Z',
      };
      addPost(post1);
      addPost(post2);
      const posts = getPosts();
      expect(posts.length).toBe(2);
      expect(posts.find((p) => p.id === 'p-1')).toBeDefined();
      expect(posts.find((p) => p.id === 'p-2')).toBeDefined();
    });
  });

  describe('updatePost', () => {
    it('updates an existing post by id', () => {
      const post = {
        id: 'p-update',
        title: 'Original Title',
        content: 'Original Content',
        authorId: 'u-admin',
        authorName: 'Admin',
        createdAt: '2024-05-01T00:00:00.000Z',
      };
      addPost(post);

      updatePost({
        id: 'p-update',
        title: 'Updated Title',
        content: 'Updated Content',
        updatedAt: '2024-06-01T00:00:00.000Z',
      });

      const posts = getPosts();
      const updated = posts.find((p) => p.id === 'p-update');
      expect(updated).toBeDefined();
      expect(updated.title).toBe('Updated Title');
      expect(updated.content).toBe('Updated Content');
      expect(updated.updatedAt).toBe('2024-06-01T00:00:00.000Z');
      // Original fields should be preserved
      expect(updated.authorId).toBe('u-admin');
      expect(updated.authorName).toBe('Admin');
      expect(updated.createdAt).toBe('2024-05-01T00:00:00.000Z');
    });

    it('does not affect other posts when updating one', () => {
      const post1 = {
        id: 'p-a',
        title: 'Post A',
        content: 'Content A',
        authorId: 'u-admin',
        authorName: 'Admin',
        createdAt: '2024-01-01T00:00:00.000Z',
      };
      const post2 = {
        id: 'p-b',
        title: 'Post B',
        content: 'Content B',
        authorId: 'u-admin',
        authorName: 'Admin',
        createdAt: '2024-01-02T00:00:00.000Z',
      };
      addPost(post1);
      addPost(post2);

      updatePost({ id: 'p-a', title: 'Post A Updated' });

      const posts = getPosts();
      expect(posts.find((p) => p.id === 'p-a').title).toBe('Post A Updated');
      expect(posts.find((p) => p.id === 'p-b').title).toBe('Post B');
    });

    it('does not add a new post when updating a non-existent id', () => {
      addPost({
        id: 'p-existing',
        title: 'Existing',
        content: 'Content',
        authorId: 'u-admin',
        authorName: 'Admin',
        createdAt: '2024-01-01T00:00:00.000Z',
      });

      updatePost({ id: 'p-nonexistent', title: 'Ghost' });

      const posts = getPosts();
      expect(posts.length).toBe(1);
      expect(posts.find((p) => p.id === 'p-nonexistent')).toBeUndefined();
    });
  });

  describe('deletePost', () => {
    it('removes a post by id', () => {
      const post = {
        id: 'p-del',
        title: 'Delete Me',
        content: 'Content',
        authorId: 'u-admin',
        authorName: 'Admin',
        createdAt: '2024-04-01T00:00:00.000Z',
      };
      addPost(post);
      expect(getPosts().length).toBe(1);

      deletePost('p-del');
      expect(getPosts().length).toBe(0);
    });

    it('does not affect other posts when deleting one', () => {
      addPost({
        id: 'p-stay',
        title: 'Stay',
        content: 'Content',
        authorId: 'u-admin',
        authorName: 'Admin',
        createdAt: '2024-01-01T00:00:00.000Z',
      });
      addPost({
        id: 'p-go',
        title: 'Go',
        content: 'Content',
        authorId: 'u-admin',
        authorName: 'Admin',
        createdAt: '2024-01-02T00:00:00.000Z',
      });

      deletePost('p-go');
      const posts = getPosts();
      expect(posts.length).toBe(1);
      expect(posts[0].id).toBe('p-stay');
    });

    it('does nothing when deleting a non-existent post id', () => {
      addPost({
        id: 'p-only',
        title: 'Only',
        content: 'Content',
        authorId: 'u-admin',
        authorName: 'Admin',
        createdAt: '2024-01-01T00:00:00.000Z',
      });
      deletePost('p-nonexistent');
      expect(getPosts().length).toBe(1);
    });
  });

  describe('getSession', () => {
    it('returns null when no session is set', () => {
      const session = getSession();
      expect(session).toBeNull();
    });

    it('returns the session object after it has been set', () => {
      const sessionObj = {
        userId: 'u-admin',
        username: 'admin',
        displayName: 'Admin',
        role: 'admin',
      };
      setSession(sessionObj);
      const session = getSession();
      expect(session).toEqual(sessionObj);
    });

    it('handles corrupted session data gracefully', () => {
      localStorage.setItem('writespace_session', 'corrupted{{{');
      const session = getSession();
      expect(session).toBeNull();
    });
  });

  describe('setSession', () => {
    it('stores a session object that can be retrieved', () => {
      const sessionObj = {
        userId: 'u-1',
        username: 'testuser',
        displayName: 'Test User',
        role: 'user',
      };
      setSession(sessionObj);
      const raw = localStorage.getItem('writespace_session');
      expect(raw).not.toBeNull();
      const parsed = JSON.parse(raw);
      expect(parsed).toEqual(sessionObj);
    });

    it('overwrites a previously set session', () => {
      const session1 = {
        userId: 'u-1',
        username: 'user1',
        displayName: 'User 1',
        role: 'user',
      };
      const session2 = {
        userId: 'u-2',
        username: 'user2',
        displayName: 'User 2',
        role: 'admin',
      };
      setSession(session1);
      setSession(session2);
      const session = getSession();
      expect(session).toEqual(session2);
    });
  });

  describe('clearSession', () => {
    it('removes the session from localStorage', () => {
      const sessionObj = {
        userId: 'u-admin',
        username: 'admin',
        displayName: 'Admin',
        role: 'admin',
      };
      setSession(sessionObj);
      expect(getSession()).not.toBeNull();

      clearSession();
      expect(getSession()).toBeNull();
    });

    it('does not throw when no session exists', () => {
      expect(() => clearSession()).not.toThrow();
    });
  });

  describe('admin user initialization', () => {
    it('ensures admin user is always present even after all users are deleted', () => {
      const users = getUsers();
      const admin = users.find((u) => u.id === 'u-admin');
      expect(admin).toBeDefined();

      // Delete admin
      deleteUser('u-admin');

      // getUsers should re-initialize admin
      const usersAfter = getUsers();
      const adminAfter = usersAfter.find((u) => u.username === 'admin');
      expect(adminAfter).toBeDefined();
    });

    it('does not duplicate admin user on repeated getUsers calls', () => {
      getUsers();
      getUsers();
      getUsers();
      const users = getUsers();
      const adminUsers = users.filter((u) => u.username === 'admin');
      expect(adminUsers.length).toBe(1);
    });
  });
});