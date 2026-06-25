# Deployment Guide

This guide covers deploying WriteSpace to [Vercel](https://vercel.com) and general deployment considerations.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Deploying to Vercel](#deploying-to-vercel)
  - [Step 1: Push to Git](#step-1-push-to-git)
  - [Step 2: Connect to Vercel](#step-2-connect-to-vercel)
  - [Step 3: Configure Build Settings](#step-3-configure-build-settings)
  - [Step 4: Deploy](#step-4-deploy)
- [Build Settings](#build-settings)
- [SPA Rewrites (vercel.json)](#spa-rewrites-verceljson)
- [Environment Variables](#environment-variables)
- [CI/CD Auto-Deploy](#cicd-auto-deploy)
- [Troubleshooting](#troubleshooting)
- [Alternative Deployment](#alternative-deployment)

---

## Prerequisites

- A [Vercel](https://vercel.com) account (free tier is sufficient)
- A Git repository hosted on GitHub, GitLab, or Bitbucket
- Node.js 18+ and npm 9+ (for local builds and testing)

## Deploying to Vercel

### Step 1: Push to Git

Ensure your project is pushed to a Git repository on one of the supported providers:

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/your-username/writespace-blog.git
git push -u origin main
```

### Step 2: Connect to Vercel

1. Log in to [Vercel](https://vercel.com/dashboard).
2. Click **"Add New…"** → **"Project"**.
3. Select your Git provider (GitHub, GitLab, or Bitbucket).
4. Authorize Vercel to access your repositories if prompted.
5. Find and select the **writespace-blog** repository.
6. Click **"Import"**.

### Step 3: Configure Build Settings

Vercel auto-detects Vite projects and pre-fills the correct build settings. Verify the following values on the import screen:

| Setting              | Value            |
| -------------------- | ---------------- |
| **Framework Preset** | Vite             |
| **Build Command**    | `npm run build`  |
| **Output Directory** | `dist`           |
| **Install Command**  | `npm install`    |
| **Node.js Version**  | 18.x (or later)  |

These defaults are correct for WriteSpace. No changes are needed unless your setup differs.

### Step 4: Deploy

1. Click **"Deploy"**.
2. Vercel will install dependencies, run the build, and deploy the output.
3. Once complete, you will receive a production URL (e.g., `https://writespace-blog.vercel.app`).
4. Visit the URL to verify the deployment.

---

## Build Settings

WriteSpace uses **Vite 5** as its build tool. The production build is configured in `vite.config.js`:

```js
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
```

- **Output directory:** `dist/` — contains the compiled HTML, JS, and CSS assets.
- **Source maps:** Enabled for production debugging. You can disable them by setting `sourcemap: false` if you prefer smaller deployments.
- **Tailwind CSS:** Processed via PostCSS during the build. Unused styles are automatically purged based on the `content` paths in `tailwind.config.js`.

To test the production build locally before deploying:

```bash
npm run build
npm run preview
```

The preview server runs at `http://localhost:4173` by default.

---

## SPA Rewrites (vercel.json)

WriteSpace is a single-page application (SPA) that uses React Router for client-side routing. The `vercel.json` file at the project root configures Vercel to handle this correctly:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

### What this does

- **All incoming requests** are rewritten to serve `index.html`, regardless of the URL path.
- React Router then reads the URL and renders the appropriate page component on the client side.
- Without this rule, navigating directly to a route like `/blogs` or `/blog/some-id` would return a **404 error** from Vercel, because no physical file exists at that path on the server.

### When this matters

- **Direct URL access:** A user bookmarks `https://your-app.vercel.app/admin` and visits it later.
- **Page refresh:** A user is on `/write` and refreshes the browser.
- **Shared links:** Someone shares a link to `/blog/abc-123` and the recipient opens it.

In all these cases, the rewrite rule ensures `index.html` is served, and React Router handles the routing.

---

## Environment Variables

WriteSpace does **not** require any environment variables. All data is stored in the browser's `localStorage`, and there are no external API calls, database connections, or third-party service integrations.

If you extend the project in the future and need environment variables:

1. Go to your Vercel project → **Settings** → **Environment Variables**.
2. Add variables with the `VITE_` prefix (required by Vite to expose them to the client).
3. Access them in code via `import.meta.env.VITE_YOUR_VARIABLE`.
4. Redeploy for changes to take effect.

**Important:** Never store secrets (API keys, database passwords) in `VITE_`-prefixed variables. They are embedded in the client-side bundle and visible to anyone inspecting the source.

---

## CI/CD Auto-Deploy

Vercel provides automatic deployments out of the box once your repository is connected:

### Production Deployments

- Every push to the **main** (or **master**) branch triggers a production deployment.
- The production URL remains stable across deployments.

### Preview Deployments

- Every push to a **non-production branch** (e.g., feature branches) creates a preview deployment.
- Each preview deployment gets a unique URL (e.g., `https://writespace-blog-git-feature-xyz.vercel.app`).
- Pull requests on GitHub automatically receive a comment with the preview URL.

### Branch Configuration

To customize which branch is used for production:

1. Go to your Vercel project → **Settings** → **Git**.
2. Under **Production Branch**, set the branch name (default is `main`).

### Running Tests Before Deploy

Vercel does not run tests by default. To ensure tests pass before deployment, you can:

1. **Use a CI service** (GitHub Actions, GitLab CI) to run `npm run test` before merging to main.
2. **Add a custom build command** in Vercel that runs tests first:

   ```
   npm run test && npm run build
   ```

   Set this in your Vercel project → **Settings** → **General** → **Build & Development Settings** → **Build Command**.

   > **Note:** If tests fail, the build will fail and the deployment will be blocked.

### Example GitHub Actions Workflow

Create `.github/workflows/ci.yml` to run tests on every push and pull request:

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 18
          cache: npm
      - run: npm ci
      - run: npm run test
```

---

## Troubleshooting

### 404 on direct URL access or page refresh

**Cause:** The server is not configured to serve `index.html` for all routes.

**Solution:** Ensure `vercel.json` exists at the project root with the SPA rewrite rule:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

If deploying to a platform other than Vercel, configure equivalent rewrite rules for your server.

### Blank page after deployment

**Cause:** Asset paths may be incorrect if the app is served from a subdirectory.

**Solution:**
- Ensure `base` is not set in `vite.config.js` (defaults to `/`, which is correct for root deployments).
- Check the browser console for 404 errors on JS/CSS files.
- Verify the build output in `dist/` contains `index.html` and an `assets/` directory.

### Styles missing or broken

**Cause:** Tailwind CSS purging may have removed styles that are dynamically constructed.

**Solution:**
- Ensure all Tailwind class names are written as complete strings (not concatenated dynamically).
- Verify the `content` paths in `tailwind.config.js` include all source files:

  ```js
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  ```

### localStorage data not persisting

**Cause:** This is expected behavior. `localStorage` is browser-specific and device-specific.

**Solution:** WriteSpace stores all data in the browser's `localStorage`. This means:
- Data does not sync across devices or browsers.
- Clearing browser data will reset all posts, users, and sessions.
- The default admin account (`admin` / `admin`) is automatically re-created if removed.

### Build fails on Vercel

**Cause:** Dependency or Node.js version mismatch.

**Solution:**
1. Ensure `package.json` lists all required dependencies.
2. Set the Node.js version in Vercel project settings to 18.x or later.
3. Run `npm run build` locally to verify the build succeeds before pushing.
4. Check the Vercel build logs for specific error messages.

---

## Alternative Deployment

If you are not using Vercel, you can deploy WriteSpace to any static file hosting service.

### Build and Serve

```bash
npm run build
npx serve dist
```

### Nginx

Add the following to your Nginx configuration to support SPA routing:

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### Netlify

Create a `_redirects` file in the `public/` directory:

```
/*    /index.html   200
```

### GitHub Pages

GitHub Pages does not natively support SPA rewrites. Use a `404.html` workaround:

1. Copy `dist/index.html` to `dist/404.html` after building.
2. Set `base` in `vite.config.js` to your repository name if deploying to `https://username.github.io/repo-name/`.

---

## Summary

| Item                    | Value / Notes                                      |
| ----------------------- | -------------------------------------------------- |
| **Platform**            | Vercel (recommended)                               |
| **Build Tool**          | Vite 5                                             |
| **Build Command**       | `npm run build`                                    |
| **Output Directory**    | `dist`                                             |
| **SPA Routing**         | Handled by `vercel.json` rewrites                  |
| **Environment Variables** | None required                                    |
| **Auto-Deploy**         | On push to main branch (Vercel default)            |
| **Preview Deploys**     | On push to non-production branches                 |
| **Default Admin**       | Username: `admin` / Password: `admin`              |
| **Data Storage**        | Browser localStorage (no backend)                  |