import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App.jsx';
import * as auth from './utils/auth.js';

// We need to render routes with MemoryRouter instead of BrowserRouter for testing.
// To do this, we mock the child page components to keep tests focused on routing.

vi.mock('./components/PublicNavbar.jsx', () => ({
  __esModule: true,
  default: () => <div data-testid="public-navbar">PublicNavbar</div>,
  PublicNavbar: () => <div data-testid="public-navbar">PublicNavbar</div>,
}));

vi.mock('./components/Navbar.jsx', () => ({
  __esModule: true,
  default: () => <div data-testid="navbar">Navbar</div>,
  Navbar: () => <div data-testid="navbar">Navbar</div>,
}));

vi.mock('./components/Footer.jsx', () => ({
  __esModule: true,
  default: () => <div data-testid="footer">Footer</div>,
  Footer: () => <div data-testid="footer">Footer</div>,
}));

vi.mock('./pages/LandingPage.jsx', () => ({
  __esModule: true,
  default: () => <div data-testid="landing-page">LandingPage</div>,
  LandingPage: () => <div data-testid="landing-page">LandingPage</div>,
}));

vi.mock('./pages/LoginPage.jsx', () => ({
  __esModule: true,
  default: () => <div data-testid="login-page">LoginPage</div>,
  LoginPage: () => <div data-testid="login-page">LoginPage</div>,
}));

vi.mock('./pages/RegisterPage.jsx', () => ({
  __esModule: true,
  default: () => <div data-testid="register-page">RegisterPage</div>,
  RegisterPage: () => <div data-testid="register-page">RegisterPage</div>,
}));

vi.mock('./pages/Home.jsx', () => ({
  __esModule: true,
  default: () => <div data-testid="home-page">Home</div>,
  Home: () => <div data-testid="home-page">Home</div>,
}));

vi.mock('./pages/ReadBlog.jsx', () => ({
  __esModule: true,
  default: () => <div data-testid="read-blog-page">ReadBlog</div>,
  ReadBlog: () => <div data-testid="read-blog-page">ReadBlog</div>,
}));

vi.mock('./pages/WriteBlog.jsx', () => ({
  __esModule: true,
  default: () => <div data-testid="write-blog-page">WriteBlog</div>,
  WriteBlog: () => <div data-testid="write-blog-page">WriteBlog</div>,
}));

vi.mock('./pages/AdminDashboard.jsx', () => ({
  __esModule: true,
  default: () => <div data-testid="admin-dashboard-page">AdminDashboard</div>,
  AdminDashboard: () => <div data-testid="admin-dashboard-page">AdminDashboard</div>,
}));

vi.mock('./pages/UserManagement.jsx', () => ({
  __esModule: true,
  default: () => <div data-testid="user-management-page">UserManagement</div>,
  UserManagement: () => <div data-testid="user-management-page">UserManagement</div>,
}));

/**
 * Helper to render App with a specific route using MemoryRouter.
 * We replace BrowserRouter by rendering the Routes directly.
 */
function renderWithRoute(route) {
  // We need to render the full App but replace BrowserRouter with MemoryRouter.
  // Since App uses BrowserRouter internally, we mock react-router-dom partially
  // to swap BrowserRouter for MemoryRouter.
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AppRoutes />
    </MemoryRouter>
  );
}

// We need to extract the routes from App without the BrowserRouter wrapper.
// The cleanest approach: mock BrowserRouter to just render children, then render App.

// Undo the MemoryRouter approach and instead mock BrowserRouter
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    BrowserRouter: ({ children }) => <>{children}</>,
  };
});

function renderApp(route) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AppRoutesWrapper />
    </MemoryRouter>
  );
}

// Since we mocked BrowserRouter to render children directly,
// wrapping App in MemoryRouter will provide the router context.
function AppRoutesWrapper() {
  // App renders BrowserRouter (now a passthrough) > Routes > Route...
  // But we need the MemoryRouter from the parent to provide context.
  // Since BrowserRouter is mocked to just render children, the Routes
  // inside App will use the MemoryRouter context from renderApp.
  return <App />;
}

// Clean up unused function
const AppRoutes = AppRoutesWrapper;

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  describe('public routes', () => {
    it('renders LandingPage at /', () => {
      renderApp('/');
      expect(screen.getByTestId('landing-page')).toBeInTheDocument();
    });

    it('renders LoginPage at /login', () => {
      renderApp('/login');
      expect(screen.getByTestId('login-page')).toBeInTheDocument();
    });

    it('renders RegisterPage at /register', () => {
      renderApp('/register');
      expect(screen.getByTestId('register-page')).toBeInTheDocument();
    });
  });

  describe('protected routes — unauthenticated users', () => {
    it('redirects unauthenticated users from /blogs to /login', () => {
      renderApp('/blogs');
      expect(screen.queryByTestId('home-page')).not.toBeInTheDocument();
      expect(screen.getByTestId('login-page')).toBeInTheDocument();
    });

    it('redirects unauthenticated users from /blog/:id to /login', () => {
      renderApp('/blog/some-id');
      expect(screen.queryByTestId('read-blog-page')).not.toBeInTheDocument();
      expect(screen.getByTestId('login-page')).toBeInTheDocument();
    });

    it('redirects unauthenticated users from /write to /login', () => {
      renderApp('/write');
      expect(screen.queryByTestId('write-blog-page')).not.toBeInTheDocument();
      expect(screen.getByTestId('login-page')).toBeInTheDocument();
    });

    it('redirects unauthenticated users from /edit/:id to /login', () => {
      renderApp('/edit/some-id');
      expect(screen.queryByTestId('write-blog-page')).not.toBeInTheDocument();
      expect(screen.getByTestId('login-page')).toBeInTheDocument();
    });

    it('redirects unauthenticated users from /admin to /login', () => {
      renderApp('/admin');
      expect(screen.queryByTestId('admin-dashboard-page')).not.toBeInTheDocument();
      expect(screen.getByTestId('login-page')).toBeInTheDocument();
    });

    it('redirects unauthenticated users from /users to /login', () => {
      renderApp('/users');
      expect(screen.queryByTestId('user-management-page')).not.toBeInTheDocument();
      expect(screen.getByTestId('login-page')).toBeInTheDocument();
    });
  });

  describe('protected routes — authenticated regular user', () => {
    beforeEach(() => {
      const userSession = {
        userId: 'u-regular',
        username: 'regular',
        displayName: 'Regular User',
        role: 'user',
      };
      localStorage.setItem('writespace_session', JSON.stringify(userSession));
    });

    it('renders Home at /blogs for authenticated user', () => {
      renderApp('/blogs');
      expect(screen.getByTestId('home-page')).toBeInTheDocument();
    });

    it('renders ReadBlog at /blog/:id for authenticated user', () => {
      renderApp('/blog/test-id');
      expect(screen.getByTestId('read-blog-page')).toBeInTheDocument();
    });

    it('renders WriteBlog at /write for authenticated user', () => {
      renderApp('/write');
      expect(screen.getByTestId('write-blog-page')).toBeInTheDocument();
    });

    it('renders WriteBlog at /edit/:id for authenticated user', () => {
      renderApp('/edit/test-id');
      expect(screen.getByTestId('write-blog-page')).toBeInTheDocument();
    });

    it('redirects non-admin user from /admin to /blogs', () => {
      renderApp('/admin');
      expect(screen.queryByTestId('admin-dashboard-page')).not.toBeInTheDocument();
      expect(screen.getByTestId('home-page')).toBeInTheDocument();
    });

    it('redirects non-admin user from /users to /blogs', () => {
      renderApp('/users');
      expect(screen.queryByTestId('user-management-page')).not.toBeInTheDocument();
      expect(screen.getByTestId('home-page')).toBeInTheDocument();
    });
  });

  describe('admin routes — authenticated admin user', () => {
    beforeEach(() => {
      const adminSession = {
        userId: 'u-admin',
        username: 'admin',
        displayName: 'Admin',
        role: 'admin',
      };
      localStorage.setItem('writespace_session', JSON.stringify(adminSession));
    });

    it('renders AdminDashboard at /admin for admin user', () => {
      renderApp('/admin');
      expect(screen.getByTestId('admin-dashboard-page')).toBeInTheDocument();
    });

    it('renders UserManagement at /users for admin user', () => {
      renderApp('/users');
      expect(screen.getByTestId('user-management-page')).toBeInTheDocument();
    });

    it('renders Home at /blogs for admin user', () => {
      renderApp('/blogs');
      expect(screen.getByTestId('home-page')).toBeInTheDocument();
    });

    it('renders WriteBlog at /write for admin user', () => {
      renderApp('/write');
      expect(screen.getByTestId('write-blog-page')).toBeInTheDocument();
    });
  });
});