import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import Navbar from '../components/Navbar.jsx';
import { getPosts, addPost, updatePost } from '../utils/storage.js';
import { getSession, isAdmin, isOwner } from '../utils/auth.js';

/**
 * Blog create/edit page component.
 * At `/write` creates a new post; at `/edit/:id` edits an existing post.
 * Form with title and content fields.
 * On create, generates UUID, sets authorId/authorName from session, saves to localStorage.
 * On edit, validates ownership (user must be owner or admin).
 * Includes Navbar.
 * @returns {JSX.Element}
 */
function WriteBlog() {
  const { id } = useParams();
  const navigate = useNavigate();
  const session = getSession();
  const isEditMode = Boolean(id);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [unauthorized, setUnauthorized] = useState(false);

  useEffect(() => {
    if (!isEditMode) return;

    const allPosts = getPosts();
    const found = allPosts.find((p) => p.id === id);

    if (!found) {
      setNotFound(true);
      return;
    }

    if (!session || (!isAdmin(session) && !isOwner(session, found))) {
      setUnauthorized(true);
      return;
    }

    setTitle(found.title);
    setContent(found.content);
  }, [id, isEditMode]);

  function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!title || title.trim().length < 1) {
      setError('Title is required');
      return;
    }

    if (!content || content.trim().length < 1) {
      setError('Content is required');
      return;
    }

    setLoading(true);

    try {
      if (isEditMode) {
        const allPosts = getPosts();
        const existingPost = allPosts.find((p) => p.id === id);

        if (!existingPost) {
          setError('Post not found');
          setLoading(false);
          return;
        }

        if (!session || (!isAdmin(session) && !isOwner(session, existingPost))) {
          setError('You do not have permission to edit this post');
          setLoading(false);
          return;
        }

        updatePost({
          id: existingPost.id,
          title: title.trim(),
          content: content.trim(),
          updatedAt: new Date().toISOString(),
        });

        navigate(`/blog/${existingPost.id}`, { replace: true });
      } else {
        const newPost = {
          id: uuidv4(),
          title: title.trim(),
          content: content.trim(),
          authorId: session.userId,
          authorName: session.displayName,
          createdAt: new Date().toISOString(),
        };

        addPost(newPost);
        navigate(`/blog/${newPost.id}`, { replace: true });
      }
    } catch {
      setError('An error occurred while saving the post');
      setLoading(false);
    }
  }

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
              The blog post you&apos;re trying to edit doesn&apos;t exist or may have been
              removed.
            </p>
            <button
              type="button"
              onClick={() => navigate('/blogs')}
              className="inline-block bg-gradient-writespace text-white font-semibold px-6 py-3 rounded-lg shadow-sm hover:opacity-90 transition-opacity"
            >
              Back to Blogs
            </button>
          </div>
        </main>
      </div>
    );
  }

  if (unauthorized) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />

        <main className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="text-center">
            <div className="text-5xl mb-4" aria-hidden="true">
              🚫
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Unauthorized
            </h1>
            <p className="text-gray-500 text-sm mb-6 max-w-md mx-auto">
              You don&apos;t have permission to edit this post.
            </p>
            <button
              type="button"
              onClick={() => navigate('/blogs')}
              className="inline-block bg-gradient-writespace text-white font-semibold px-6 py-3 rounded-lg shadow-sm hover:opacity-90 transition-opacity"
            >
              Back to Blogs
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            {isEditMode ? 'Edit Post' : 'Write a New Post'}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {isEditMode
              ? 'Update your blog post below'
              : 'Share your thoughts with the community'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="title"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Title
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter your post title"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="content"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Content
            </label>
            <textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your blog post content here…"
              required
              rows={12}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-colors resize-y"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={loading}
              className="bg-gradient-writespace text-white font-semibold px-6 py-2.5 rounded-lg shadow-sm hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading
                ? isEditMode
                  ? 'Saving…'
                  : 'Publishing…'
                : isEditMode
                  ? 'Save Changes'
                  : 'Publish Post'}
            </button>
            <button
              type="button"
              onClick={() => navigate(isEditMode ? `/blog/${id}` : '/blogs')}
              className="text-sm font-medium text-gray-600 hover:text-gray-800 px-4 py-2.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export { WriteBlog };
export default WriteBlog;