import { Link, useNavigate } from 'react-router-dom';
import Avatar from './Avatar.jsx';
import { getSession, isAdmin, logout } from '../utils/auth.js';

/**
 * Authenticated navigation bar component.
 * Displays app logo, navigation links (Blogs, Write), admin-only links (Dashboard, Users),
 * user avatar with display name, and logout button.
 * Uses auth.js for session and role checks. Sticky design with Tailwind styling.
 * @returns {JSX.Element}
 */
function Navbar() {
  const navigate = useNavigate();
  const session = getSession();
  const admin = session && isAdmin(session);
  const role = admin ? 'admin' : 'user';

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2">
              <span className="text-xl font-bold bg-gradient-writespace bg-clip-text text-transparent">
                WriteSpace
              </span>
            </Link>

            <div className="flex items-center gap-3">
              <Link
                to="/blogs"
                className="text-sm font-medium text-gray-700 hover:text-violet-600 transition-colors"
              >
                Blogs
              </Link>
              <Link
                to="/write"
                className="text-sm font-medium text-gray-700 hover:text-violet-600 transition-colors"
              >
                Write
              </Link>
              {admin && (
                <>
                  <Link
                    to="/admin"
                    className="text-sm font-medium text-gray-700 hover:text-violet-600 transition-colors"
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/users"
                    className="text-sm font-medium text-gray-700 hover:text-violet-600 transition-colors"
                  >
                    Users
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {session && (
              <>
                <div className="flex items-center gap-2">
                  <Avatar role={role} size="sm" />
                  <span className="text-sm font-medium text-gray-800">
                    {session.displayName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-sm font-medium text-gray-600 hover:text-red-600 transition-colors px-3 py-1.5 rounded-lg hover:bg-red-50"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export { Navbar };
export default Navbar;