# Changelog

All notable changes to the WriteSpace project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-06-15

### Added

- **Public Landing Page** — Hero section with call-to-action buttons, feature cards highlighting Write & Publish, Role-Based Access, and Instant & Local capabilities, and a latest posts preview section.
- **Authentication System** — Login and registration forms with client-side credential validation, session management via localStorage, and automatic redirect for already-authenticated users.
- **Role-Based Access Control** — Two roles (`admin` and `user`) with route guards via `ProtectedRoute` component. Unauthenticated users are redirected to `/login`; non-admin users accessing admin routes are redirected to `/blogs`.
- **Default Admin Account** — Hard-coded admin user (`admin` / `admin`) that is automatically re-created if removed from localStorage, ensuring platform access is always available.
- **Blog CRUD with Ownership** — Create, read, edit, and delete blog posts. Users can edit and delete their own posts; admins can edit and delete any post. Posts include title, content, author info, and timestamps.
- **Admin Dashboard** — Stats overview displaying total posts, total users, admin count, and user count via `StatCard` components. Quick-action buttons for writing posts and managing users. Recent posts listing (up to 5).
- **User Management** — Admin-only page for creating new users with display name, username, password, and role selection. User listing with `UserRow` components. Delete functionality with protection for the default admin account and the currently logged-in user.
- **localStorage Persistence** — All data (users, posts, sessions) persisted in the browser's localStorage under `writespace_users`, `writespace_posts`, and `writespace_session` keys. Graceful handling of corrupted data with automatic fallback.
- **Responsive Tailwind CSS UI** — Fully responsive design using Tailwind CSS 3 utility classes. Custom `writespace` color palette and gradient background utilities. Sticky navigation bars, card-based layouts, and mobile-friendly grid systems.
- **Navigation Components** — `PublicNavbar` for guest users with Login and Register links; `Navbar` for authenticated users with role-aware navigation links, user avatar, and logout button.
- **Role-Based Avatars** — `Avatar` component displaying a crown emoji for admins and a book emoji for regular users with corresponding color themes.
- **Vercel SPA Deployment** — `vercel.json` configuration with rewrite rules for client-side routing support.
- **Testing Suite** — Unit tests for `auth.js` and `storage.js` utilities using Vitest. Route and navigation tests for `App.jsx` using Testing Library and MemoryRouter. localStorage mock in test setup for consistent test isolation.
- **Project Tooling** — Vite 5 for development server and production builds, PostCSS with Autoprefixer, and Vitest with jsdom environment for testing.