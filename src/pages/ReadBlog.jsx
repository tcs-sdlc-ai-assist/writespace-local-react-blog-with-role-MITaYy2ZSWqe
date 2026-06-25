import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Avatar from '../components/Avatar.jsx';
import { getPosts, deletePost } from '../utils/storage.js';
import { getSession, isAdmin, isOwner } from '../utils/auth.js';

/**
 * Formats an ISO date string into a human-readable format.
 * @param {string} dateStr - ISO date string
 * @returns {string} formatted date
 */
function formatDate(dateStr) {
  if (!dateStr) return '';
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}

/**
 * Full blog reading page at route `/blog/:id`.
 * Displays title, author (with avatar), date, and full content.
 * Shows edit/delete buttons per ownership rules (owner or admin).
 * Delete uses confirmation dialog and redirects to /blogs.
 * Invalid/missing IDs show not found message with back link.
 * Includes Navbar.
 * @returns {JSX.Element}
 */
function ReadBlog() {
  const { id } = useParams();
  const navigate = useNavigate();
  const session = getSession();
  const [post, setPost] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const allPosts = getPosts();
    const found = allPosts.find((p) => p.id === id);
    if (found) {
      setPost(found);
    } else {
      setNotFound(true);
    }
  }, [id]);

  function handleDelete() {
    if (!post) return;
    const confirmed = window.confirm(
      'Are you sure you want to delete this post? This action cannot be undone.'
    );
    if (confirmed) {
      deletePost(post.id);
      navigate('/blogs', { replace: true });
    }
  }

  const canEdit = session && post && (isAdmin(session) || isOwner(session, post));
  const authorRole = post && post.authorId === 'u-admin' ? 'admin' : 'user';

  if (notFound) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />

        <main className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="text-center">
            <div className="text-5xl mb-4" aria-hidden="true">
              🔍
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Post Not Found
            </h1>
            <p className="text-gray-500 text-sm mb-6 max-w-md mx-auto">
              The blog post you&apos;re looking for doesn&apos;t exist or may have been
              removed.
            </p>
            <Link
              to="/blogs"
              className="inline-block bg-gradient-writespace text-white font-semibold px-6 py-3 rounded-lg shadow-sm hover:opacity-90 transition-opacity"
            >
              Back to Blogs
            </Link>
          </div>
        </main>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />

        <main className="flex-1 flex items-center justify-center px-4 py-12">
          <p className="text-gray-500 text-sm">Loading…</p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link
            to="/blogs"
            className="text-sm text-gray-500 hover:text-violet-600 transition-colors"
          >
            ← Back to Blogs
          </Link>
        </div>

        <article className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sm:p-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
            {post.title}
          </h1>

          <div className="flex items-center justify-between mb-6 pb-6 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <Avatar role={authorRole} size="md" />
              <div className="flex flex-col">
                <span className="text-sm font-medium text-gray-800">
                  {post.authorName}
                </span>
                <span className="text-xs text-gray-500">
                  {formatDate(post.createdAt)}
                </span>
              </div>
            </div>

            {canEdit && (
              <div className="flex items-center gap-2">
                <Link
                  to={`/edit/${post.id}`}
                  className="text-sm font-medium text-violet-600 hover:text-violet-800 px-3 py-1.5 rounded-lg hover:bg-violet-50 transition-colors"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="text-sm font-medium text-red-600 hover:text-red-800 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
                >
                  Delete
                </button>
              </div>
            )}
          </div>

          <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap leading-relaxed">
            {post.content}
          </div>
        </article>
      </main>
    </div>
  );
}

export { ReadBlog };
export default ReadBlog;