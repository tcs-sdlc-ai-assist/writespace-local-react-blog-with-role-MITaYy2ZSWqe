import PropTypes from 'prop-types';

const sizeClasses = {
  sm: 'w-8 h-8 text-sm',
  md: 'w-10 h-10 text-base',
  lg: 'w-14 h-14 text-xl',
};

/**
 * Avatar component that renders a role-based avatar.
 * Admins get a crown emoji with violet background; users get a book emoji with indigo background.
 * @param {Object} props
 * @param {'admin'|'user'} props.role - the user role
 * @param {'sm'|'md'|'lg'} [props.size='md'] - avatar size
 * @returns {JSX.Element}
 */
function Avatar({ role, size = 'md' }) {
  const isAdmin = role === 'admin';
  const emoji = isAdmin ? '👑' : '📖';
  const bgClass = isAdmin
    ? 'bg-violet-200 text-violet-800'
    : 'bg-indigo-200 text-indigo-800';
  const sizeClass = sizeClasses[size] || sizeClasses.md;

  return (
    <div
      className={`${sizeClass} ${bgClass} inline-flex items-center justify-center rounded-full flex-shrink-0`}
      aria-label={isAdmin ? 'Admin avatar' : 'User avatar'}
    >
      <span role="img" aria-hidden="true">
        {emoji}
      </span>
    </div>
  );
}

Avatar.propTypes = {
  role: PropTypes.oneOf(['admin', 'user']).isRequired,
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
};

export { Avatar };
export default Avatar;