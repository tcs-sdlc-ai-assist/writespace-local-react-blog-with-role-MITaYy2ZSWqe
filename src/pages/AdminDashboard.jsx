import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import StatCard from '../components/StatCard.jsx';
import BlogCard from '../components/BlogCard.jsx';
import { getPosts, getUsers } from '../utils/storage.js';
import { getSession } from '../utils/auth.js';

/**
 * Admin-only dashboard page at route `/admin`.
 * Displays four stat cards (total posts, total users, admin count, user count)
 * using StatCard component. Shows quick-action buttons (Write Post, Manage Users).
 * Lists recent posts (up to 5). Non-admins are redirected via ProtectedRoute.
 * Includes Navbar.
 * @returns {JSX.Element}
 */
function AdminDashboard() {
  const session = getSession();
  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const allPosts = getPosts();
    const sorted = allPosts
      .slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    setPosts(sorted);

    const allUsers = getUsers();
    setUsers(allUsers);
  }, []);

  const totalPosts = posts.length;
  const totalUsers = users.length;
  const adminCount = users.filter((u) => u.role === 'admin').length;
  const userCount = users.filter((u) => u.role === 'user').length;
  const recentPosts = posts.slice(0, 5);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Admin Dashboard
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Overview of your WriteSpace platform
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Posts"
            value={totalPosts}
            icon="📝"
            color="violet"
          />
          <StatCard
            title="Total Users"
            value={totalUsers}
            icon="👥"
            color="indigo"
          />
          <StatCard
            title="Admins"
            value={adminCount}
            icon="👑"
            color="yellow"
          />
          <StatCard
            title="Users"
            value={userCount}
            icon="📖"
            color="green"
          />
        </div>

        <div className="flex items-center gap-3 mb-8">
          <Link
            to="/write"
            className="inline-flex items-center gap-1 bg-gradient-writespace text-white font-semibold px-4 py-2 rounded-lg shadow-sm hover:opacity-90 transition-opacity text-sm"
          >
            ✍️ Write Post
          </Link>
          <Link
            to="/users"
            className="inline-flex items-center gap-1 bg-indigo-600 text-white font-semibold px-4 py-2 rounded-lg shadow-sm hover:opacity-90 transition-opacity text-sm"
          >
            👥 Manage Users
          </Link>
        </div>

        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Recent Posts
          </h2>
          {recentPosts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentPosts.map((post) => (
                <BlogCard key={post.id} post={post} session={session} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-5xl mb-4" aria-hidden="true">
                📝
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                No posts yet
              </h3>
              <p className="text-gray-500 text-sm mb-6 max-w-md mx-auto">
                Get started by creating the first blog post on the platform.
              </p>
              <Link
                to="/write"
                className="inline-block bg-gradient-writespace text-white font-semibold px-6 py-3 rounded-lg shadow-sm hover:opacity-90 transition-opacity"
              >
                Write a Post
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export { AdminDashboard };
export default AdminDashboard;