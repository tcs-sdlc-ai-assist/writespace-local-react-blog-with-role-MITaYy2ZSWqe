import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import Avatar from './Avatar.jsx';
import { isAdmin, isOwner } from '../utils/auth.js';

/**
 * Truncates a string to the specified max length, appending ellipsis if needed.
 * @param {string} text - the text to truncate
 * @param {number} maxLength - maximum character length
 * @returns {string} truncated text
 */
function truncate(text, maxLength = 150) {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + '…';
}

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
 * BlogCard component that renders a blog post card for the blog list grid.
 * Displays title, excerpt (truncated content), date, author name, role-based avatar,
 * and a conditional edit button based on ownership rules.
 * Links to /blog/:id for reading.
 * @param {Object} props
 * @param {Object} props.post - the post object to display
 * @param {string} props.post.id - post id
 * @param {string} props.post.title - post title
 * @param {string} props.post.content - post content
 * @param {string} props.post.createdAt - ISO date string
 * @param {string} props.post.authorId - author user id
 * @param {string} props.post.authorName - author display name
 * @param {Object|null} [props.session] - current session object
 * @returns {JSX.Element}
 */
function BlogCard({ post, session }) {
  const canEdit = session && (isAdmin(session) || isOwner(session, post));
  const authorRole = post.authorId === 'u-admin' ? 'admin' : 'user';

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col transition-shadow hover:shadow-md">
      <div className="p-5 flex flex-col flex-1">
        <Link to={`/blog/${post.id}`} className="group">
          <h3 className="text-lg font-bold text-gray-900 group-hover:text-violet-600 transition-colors line-clamp-2 mb-2">
            {post.title}
          </h3>
        </Link>

        <p className="text-gray-600 text-sm flex-1 mb-4">
          {truncate(post.content, 150)}
        </p>

        <div className="flex items-center justify-between mt-auto">
          <div className="flex items-center gap-2">
            <Avatar role={authorRole} size="sm" />
            <div className="flex flex-col">
              <span className="text-sm font-medium text-gray-800">
                {post.authorName}
              </span>
              <span className="text-xs text-gray-500">
                {formatDate(post.createdAt)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={`/blog/${post.id}`}
              className="text-sm text-indigo-600 hover:text-indigo-800 font-medium transition-colors"
            >
              Read
            </Link>
            {canEdit && (
              <Link
                to={`/edit/${post.id}`}
                className="text-sm text-violet-600 hover:text-violet-800 font-medium transition-colors"
              >
                Edit
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

BlogCard.propTypes = {
  post: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    content: PropTypes.string.isRequired,
    createdAt: PropTypes.string.isRequired,
    authorId: PropTypes.string.isRequired,
    authorName: PropTypes.string.isRequired,
  }).isRequired,
  session: PropTypes.shape({
    userId: PropTypes.string,
    username: PropTypes.string,
    displayName: PropTypes.string,
    role: PropTypes.string,
  }),
};

export { BlogCard };
export default BlogCard;