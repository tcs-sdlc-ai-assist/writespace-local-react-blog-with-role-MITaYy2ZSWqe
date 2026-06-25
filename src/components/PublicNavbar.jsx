import { Link } from 'react-router-dom';
import { getSession, isAdmin } from '../utils/auth.js';

/**
 * Public navigation bar for unauthenticated users (guests).
 * Displays app logo/name and CTA buttons for Login and Register.
 * If user is already authenticated, shows role-aware links instead.
 * Sticky design with Tailwind styling.
 * @returns {JSX.Element}
 */
function PublicNavbar() {
  const session = getSession();
  const authenticated = session !== null;
  const admin = authenticated && isAdmin(session);

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-xl font-bold bg-gradient-writespace bg-clip-text text-transparent">
              WriteSpace
            </span>
          </Link>

          <div className="flex items-center gap-3">
            {authenticated ? (
              <>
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
                <span className="text-sm font-medium text-violet-600">
                  {session.displayName}
                </span>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium text-gray-700 hover:text-violet-600 transition-colors px-3 py-1.5 rounded-lg"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-medium text-white bg-gradient-writespace hover:opacity-90 transition-opacity px-4 py-1.5 rounded-lg shadow-sm"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export { PublicNavbar };
export default PublicNavbar;