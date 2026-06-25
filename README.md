# WriteSpace

A modern blogging platform built with React 18 and Vite. WriteSpace lets users write, publish, and manage blog posts with role-based access control — all powered by localStorage for a fast, backend-free experience.

## Tech Stack

- **React 18** — UI library
- **React Router v6** — client-side routing
- **Vite 5** — build tool and dev server
- **Tailwind CSS 3** — utility-first styling
- **Vitest** — unit and component testing
- **Testing Library** — React component testing utilities
- **uuid** — unique ID generation
- **PropTypes** — runtime prop validation

## Getting Started

### Prerequisites

- Node.js 18+ and npm 9+

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Opens the app at [http://localhost:3000](http://localhost:3000).

### Build

```bash
npm run build
```

Outputs production-ready files to the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

### Run Tests

```bash
npm run test
```

Watch mode:

```bash
npm run test:watch
```

## Default Admin Account

The platform ships with a hard-coded admin user that is always available:

| Field        | Value   |
| ------------ | ------- |
| Username     | `admin` |
| Password     | `admin` |
| Display Name | Admin   |
| Role         | admin   |

This account cannot be deleted and is automatically re-created if removed from localStorage.

## Folder Structure

```
writespace-blog/
├── index.html                  # HTML entry point
├── package.json                # Dependencies and scripts
├── postcss.config.js           # PostCSS configuration (Tailwind)
├── tailwind.config.js          # Tailwind CSS configuration
├── vite.config.js              # Vite configuration
├── vitest.config.js            # Vitest configuration
├── vitest.setup.js             # Test setup (jest-dom, localStorage mock)
├── vercel.json                 # Vercel deployment config (SPA rewrites)
├── src/
│   ├── main.jsx                # React entry point
│   ├── App.jsx                 # Root component with route definitions
│   ├── App.test.jsx            # Route and navigation tests
│   ├── index.css               # Tailwind directives
│   ├── components/
│   │   ├── Avatar.jsx          # Role-based avatar (admin crown / user book)
│   │   ├── BlogCard.jsx        # Blog post card for grid listings
│   │   ├── Footer.jsx          # Site footer with links
│   │   ├── Navbar.jsx          # Authenticated navigation bar
│   │   ├── ProtectedRoute.jsx  # Route guard (auth + role check)
│   │   ├── PublicNavbar.jsx    # Public navigation bar for guests
│   │   ├── StatCard.jsx        # Stat card for admin dashboard
│   │   └── UserRow.jsx         # User row for admin user management
│   ├── pages/
│   │   ├── AdminDashboard.jsx  # Admin dashboard with stats and recent posts
│   │   ├── Home.jsx            # Blog list page (all posts)
│   │   ├── LandingPage.jsx     # Public landing page with hero and features
│   │   ├── LoginPage.jsx       # Login form
│   │   ├── ReadBlog.jsx        # Full blog post view
│   │   ├── RegisterPage.jsx    # Registration form
│   │   ├── UserManagement.jsx  # Admin user CRUD management
│   │   └── WriteBlog.jsx       # Create / edit blog post form
│   └── utils/
│       ├── auth.js             # Authentication logic (login, register, session)
│       ├── auth.test.js        # Auth utility tests
│       ├── storage.js          # localStorage CRUD operations
│       └── storage.test.js     # Storage utility tests
```

## Route Map

### Public Routes

| Path        | Component      | Description                  |
| ----------- | -------------- | ---------------------------- |
| `/`         | LandingPage    | Public landing page          |
| `/login`    | LoginPage      | User login form              |
| `/register` | RegisterPage   | User registration form       |

### Protected Routes (Authenticated Users)

| Path        | Component | Description                        |
| ----------- | --------- | ---------------------------------- |
| `/blogs`    | Home      | All blog posts listing             |
| `/blog/:id` | ReadBlog  | Full blog post view                |
| `/write`    | WriteBlog | Create a new blog post             |
| `/edit/:id` | WriteBlog | Edit an existing blog post         |

### Admin Routes (Admin Role Required)

| Path     | Component      | Description                    |
| -------- | -------------- | ------------------------------ |
| `/admin` | AdminDashboard | Admin dashboard with stats     |
| `/users` | UserManagement | User management (CRUD)         |

**Access control:**

- Unauthenticated users are redirected to `/login`.
- Non-admin users accessing admin routes are redirected to `/blogs`.

## localStorage Schema

All data is persisted in the browser's localStorage under the following keys:

### `writespace_users`

Array of user objects:

```json
[
  {
    "id": "u-admin",
    "displayName": "Admin",
    "username": "admin",
    "password": "admin",
    "role": "admin",
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  {
    "id": "uuid-v4",
    "displayName": "Jane Doe",
    "username": "janedoe",
    "password": "plaintext",
    "role": "user",
    "createdAt": "2024-06-15T12:00:00.000Z"
  }
]
```

| Field         | Type     | Description                          |
| ------------- | -------- | ------------------------------------ |
| `id`          | string   | Unique user ID (UUID v4 or `u-admin`) |
| `displayName` | string   | User's display name (min 2 chars)    |
| `username`    | string   | Unique username (min 3 chars)        |
| `password`    | string   | Plaintext password (min 4 chars)     |
| `role`        | string   | `"admin"` or `"user"`                |
| `createdAt`   | string   | ISO 8601 timestamp                   |

### `writespace_posts`

Array of post objects:

```json
[
  {
    "id": "uuid-v4",
    "title": "My First Post",
    "content": "Hello world! This is my first blog post.",
    "authorId": "u-admin",
    "authorName": "Admin",
    "createdAt": "2024-06-01T00:00:00.000Z"
  }
]
```

| Field        | Type   | Description                     |
| ------------ | ------ | ------------------------------- |
| `id`         | string | Unique post ID (UUID v4)        |
| `title`      | string | Post title                      |
| `content`    | string | Post body content               |
| `authorId`   | string | ID of the author user           |
| `authorName` | string | Display name of the author      |
| `createdAt`  | string | ISO 8601 creation timestamp     |
| `updatedAt`  | string | ISO 8601 update timestamp (optional, set on edit) |

### `writespace_session`

Current session object (or absent if logged out):

```json
{
  "userId": "u-admin",
  "username": "admin",
  "displayName": "Admin",
  "role": "admin"
}
```

| Field         | Type   | Description                |
| ------------- | ------ | -------------------------- |
| `userId`      | string | ID of the logged-in user   |
| `username`    | string | Username                   |
| `displayName` | string | Display name               |
| `role`        | string | `"admin"` or `"user"`      |

## Deployment

### Vercel

The project includes a `vercel.json` configuration for SPA routing. To deploy:

1. Push the repository to GitHub, GitLab, or Bitbucket.
2. Import the project in [Vercel](https://vercel.com).
3. Vercel auto-detects Vite and configures the build:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Deploy. The `vercel.json` rewrite rule ensures all routes serve `index.html` for client-side routing.

### Manual Deployment

Build the project and serve the `dist/` directory with any static file server:

```bash
npm run build
npx serve dist
```

Ensure your server is configured to redirect all routes to `index.html` for SPA support.

## License

Private — All rights reserved.