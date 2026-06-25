import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import BlogCard from '../components/BlogCard.jsx';
import { getPosts } from '../utils/storage.js';
import { getSession } from '../utils/auth.js';

/**
 * Authenticated blog list page at route `/blogs`.
 * Displays all posts in a responsive grid using BlogCard components.
 * Shows empty state with write CTA if no posts exist.
 * Admins see edit/delete on all posts; users see only on their own.
 * Includes Navbar.
 * @returns {JSX.Element}
 */
function Home() {
  const session = getSession();
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    const allPosts = getPosts();
    const sorted = allPosts
      .slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    setPosts(sorted);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            All Posts
          </h1>
          <Link
            to="/write"
            className="inline-flex items-center gap-1 bg-gradient-writespace text-white font-semibold px-4 py-2 rounded-lg shadow-sm hover:opacity-90 transition-opacity text-sm"
          >
            ✍️ Write
          </Link>
        </div>

        {posts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <BlogCard key={post.id} post={post} session={session} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="text-5xl mb-4" aria-hidden="true">
              📝
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              No posts yet
            </h2>
            <p className="text-gray-500 text-sm mb-6 max-w-md mx-auto">
              Be the first to share your thoughts with the community. Start
              writing your first blog post today!
            </p>
            <Link
              to="/write"
              className="inline-block bg-gradient-writespace text-white font-semibold px-6 py-3 rounded-lg shadow-sm hover:opacity-90 transition-opacity"
            >
              Write a Post
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}

export { Home };
export default Home;