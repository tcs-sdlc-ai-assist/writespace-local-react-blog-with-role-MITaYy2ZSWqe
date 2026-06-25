import { Navigate, Outlet } from 'react-router-dom';
import PropTypes from 'prop-types';
import { getSession, isAdmin } from '../utils/auth.js';

/**
 * Route guard component that checks authentication and role-based access.
 * Redirects unauthenticated users to /login.
 * If role='admin' is specified, redirects non-admin users to /blogs.
 * Renders children or Outlet if authorized.
 * @param {Object} props
 * @param {'admin'} [props.role] - optional required role
 * @param {React.ReactNode} [props.children] - child elements to render if authorized
 * @returns {JSX.Element}
 */
function ProtectedRoute({ role, children }) {
  const session = getSession();

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (role === 'admin' && !isAdmin(session)) {
    return <Navigate to="/blogs" replace />;
  }

  return children ? children : <Outlet />;
}

ProtectedRoute.propTypes = {
  role: PropTypes.oneOf(['admin']),
  children: PropTypes.node,
};

export { ProtectedRoute };
export default ProtectedRoute;