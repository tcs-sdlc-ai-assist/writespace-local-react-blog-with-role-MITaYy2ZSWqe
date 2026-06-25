import { Link } from 'react-router-dom';

/**
 * Footer component with copyright notice, app name, and relevant links.
 * Used on the landing page and optionally on other pages.
 * @returns {JSX.Element}
 */
function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-50 border-t border-gray-200">
      <div className="max-w-6xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold bg-gradient-writespace bg-clip-text text-transparent">
              WriteSpace
            </span>
            <span className="text-sm text-gray-500">
              — A modern blogging platform
            </span>
          </div>

          <nav className="flex items-center gap-4" aria-label="Footer navigation">
            <Link
              to="/"
              className="text-sm text-gray-600 hover:text-violet-600 transition-colors"
            >
              Home
            </Link>
            <Link
              to="/blogs"
              className="text-sm text-gray-600 hover:text-violet-600 transition-colors"
            >
              Blogs
            </Link>
            <Link
              to="/login"
              className="text-sm text-gray-600 hover:text-violet-600 transition-colors"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="text-sm text-gray-600 hover:text-violet-600 transition-colors"
            >
              Register
            </Link>
          </nav>
        </div>

        <div className="mt-6 border-t border-gray-200 pt-4 text-center">
          <p className="text-xs text-gray-400">
            © {currentYear} WriteSpace. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export { Footer };
export default Footer;