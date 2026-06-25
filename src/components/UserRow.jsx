import PropTypes from 'prop-types';
import Avatar from './Avatar.jsx';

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
 * UserRow component for the admin user management panel.
 * Displays user info (displayName, username, role, createdAt) with a role-based avatar.
 * Shows a delete button with protection for the hard-coded admin user and the currently logged-in user.
 * @param {Object} props
 * @param {Object} props.user - the user object to display
 * @param {string} props.user.id - user id
 * @param {string} props.user.displayName - user display name
 * @param {string} props.user.username - username
 * @param {string} props.user.role - user role ('admin' or 'user')
 * @param {string} props.user.createdAt - ISO date string
 * @param {Object|null} props.session - current session object
 * @param {Function} props.onDelete - callback invoked with user id when delete is clicked
 * @returns {JSX.Element}
 */
function UserRow({ user, session, onDelete }) {
  const isHardCodedAdmin = user.id === 'u-admin';
  const isCurrentUser = session && session.userId === user.id;
  const isDeleteDisabled = isHardCodedAdmin || isCurrentUser;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex items-center justify-between transition-shadow hover:shadow-md">
      <div className="flex items-center gap-3">
        <Avatar role={user.role === 'admin' ? 'admin' : 'user'} size="md" />
        <div className="flex flex-col">
          <span className="text-sm font-bold text-gray-900">
            {user.displayName}
          </span>
          <span className="text-xs text-gray-500">@{user.username}</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden sm:flex flex-col items-end">
          <span
            className={`text-xs font-medium px-2 py-0.5 rounded-full ${
              user.role === 'admin'
                ? 'bg-violet-100 text-violet-700'
                : 'bg-indigo-100 text-indigo-700'
            }`}
          >
            {user.role}
          </span>
          <span className="text-xs text-gray-400 mt-1">
            {formatDate(user.createdAt)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onDelete(user.id)}
          disabled={isDeleteDisabled}
          className={`text-sm font-medium px-3 py-1.5 rounded-lg transition-colors ${
            isDeleteDisabled
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-red-100 text-red-700 hover:bg-red-200'
          }`}
          aria-label={`Delete user ${user.displayName}`}
        >
          Delete
        </button>
      </div>
    </div>
  );
}

UserRow.propTypes = {
  user: PropTypes.shape({
    id: PropTypes.string.isRequired,
    displayName: PropTypes.string.isRequired,
    username: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
    createdAt: PropTypes.string.isRequired,
  }).isRequired,
  session: PropTypes.shape({
    userId: PropTypes.string,
    username: PropTypes.string,
    displayName: PropTypes.string,
    role: PropTypes.string,
  }),
  onDelete: PropTypes.func.isRequired,
};

export { UserRow };
export default UserRow;