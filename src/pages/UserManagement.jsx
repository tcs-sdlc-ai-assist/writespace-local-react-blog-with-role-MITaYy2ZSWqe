import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar.jsx';
import UserRow from '../components/UserRow.jsx';
import { getUsers, addUser, deleteUser } from '../utils/storage.js';
import { getSession } from '../utils/auth.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Admin-only user management page at route `/users`.
 * Displays all users using UserRow component in a responsive list.
 * Includes a create user form with displayName, username, password, and role fields.
 * Validates uniqueness of username. Delete requires confirmation;
 * hard-coded admin and self cannot be deleted.
 * Includes Navbar.
 * @returns {JSX.Element}
 */
function UserManagement() {
  const session = getSession();
  const [users, setUsers] = useState([]);
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadUsers();
  }, []);

  function loadUsers() {
    const allUsers = getUsers();
    const sorted = allUsers
      .slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    setUsers(sorted);
  }

  function handleCreateUser(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!displayName || displayName.length < 2) {
      setError('Display name must be at least 2 characters');
      return;
    }

    if (!username || username.length < 3) {
      setError('Username must be at least 3 characters');
      return;
    }

    if (!password || password.length < 4) {
      setError('Password must be at least 4 characters');
      return;
    }

    if (username.toLowerCase() === 'admin') {
      setError('Username "admin" is reserved');
      return;
    }

    const existingUsers = getUsers();
    if (existingUsers.some((u) => u.username === username)) {
      setError('Username already exists');
      return;
    }

    setLoading(true);

    try {
      const newUser = {
        id: uuidv4(),
        displayName: displayName.trim(),
        username: username.trim(),
        password,
        role,
        createdAt: new Date().toISOString(),
      };

      addUser(newUser);
      loadUsers();

      setDisplayName('');
      setUsername('');
      setPassword('');
      setRole('user');
      setSuccess(`User "${newUser.displayName}" created successfully`);
      setLoading(false);
    } catch {
      setError('An error occurred while creating the user');
      setLoading(false);
    }
  }

  function handleDelete(userId) {
    const userToDelete = users.find((u) => u.id === userId);
    if (!userToDelete) return;

    if (userToDelete.id === 'u-admin') {
      setError('Cannot delete the default admin user');
      return;
    }

    if (session && session.userId === userId) {
      setError('Cannot delete your own account');
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete user "${userToDelete.displayName}"? This action cannot be undone.`
    );

    if (confirmed) {
      setError('');
      setSuccess('');
      deleteUser(userId);
      loadUsers();
      setSuccess(`User "${userToDelete.displayName}" has been deleted`);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            User Management
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage all users on the WriteSpace platform
          </p>
        </div>

        {/* Create User Form */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">
            Create New User
          </h2>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm">
              {success}
            </div>
          )}

          <form onSubmit={handleCreateUser} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="displayName"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Display Name
                </label>
                <input
                  id="displayName"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Enter display name"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="username"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Username
                </label>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Choose a username"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a password"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="role"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Role
                </label>
                <select
                  id="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-colors bg-white"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="bg-gradient-writespace text-white font-semibold px-6 py-2.5 rounded-lg shadow-sm hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating…' : 'Create User'}
            </button>
          </form>
        </div>

        {/* Users List */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            All Users ({users.length})
          </h2>

          {users.length > 0 ? (
            <div className="space-y-3">
              {users.map((user) => (
                <UserRow
                  key={user.id}
                  user={user}
                  session={session}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-5xl mb-4" aria-hidden="true">
                👥
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                No users found
              </h3>
              <p className="text-gray-500 text-sm max-w-md mx-auto">
                Create a new user using the form above.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export { UserManagement };
export default UserManagement;