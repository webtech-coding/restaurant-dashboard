# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

`restaurant-dashboard` is the React 19 + Vite 8 frontend (plain JavaScript/JSX, ES modules, no TypeScript) for the restaurant side of a food delivery system. Its backend is the sibling Express API in `../core-api`, which has its own CLAUDE.md. Stack: Mantine 9 (UI, `@mantine/form`, `@mantine/notifications`), Redux Toolkit, Axios, React Router 8 (import from `react-router`, not `react-router-dom`), and `@tabler/icons-react`.

This folder has its own `.git`, separate from `core-api` (whose CLAUDE.md says its repo is rooted at `food-delivery-system/`).

## Commands

```bash
npm run dev           # Vite dev server on port 3000 (strictPort: fails if 3000 is taken)
npm run build         # production build to dist/
npm run preview       # serve the built dist/
npm run lint          # eslint .
npm run format        # prettier --write .
npm run format:check  # prettier --check .
```

- There is no test runner or test suite yet.
- A Husky pre-commit hook runs `lint-staged`. It runs `eslint --fix` then `prettier --write` on staged `*.js`/`*.jsx` files, and `prettier --write` on staged `json/css/md/html` files. ESLint errors that can't be fixed automatically block the commit.
- Prettier style (`.prettierrc.json`): no semicolons, single quotes, trailing commas, 100-character lines. `eslint-config-prettier` is the last entry in `eslint.config.js`, so ESLint doesn't enforce formatting.
- ESLint uses browser globals for app code. `*.config.js` files get Node globals.

## Architecture

- **Entry (`src/main.jsx`)**: imports the Mantine CSS, wraps the app in Redux `Provider` → `MantineProvider` (theme in `src/theme.js`) → `RouterProvider`. Before the first render it dispatches `restoreSession()` and registers the session-expired handler on the Axios client. Mantine needs `postcss.config.js` (postcss-preset-mantine).
- **Auth is cookie-only.** core-api sets httpOnly `accessToken` (15 min, path `/`) and `refreshToken` (path `/api/v1/auth`) cookies. The client never stores or sends tokens, and there is no `/me` endpoint. `restoreSession` calls `POST /auth/refresh`, whose response includes the user, so it is the only way to learn on load whether someone is signed in.
- **`src/api/client.js`**: the shared Axios instance (`baseURL` = `VITE_API_BASE_URL` or `/api/v1`). Every error is rejected as an `ApiError` (`{ status, code, message, details }`, see `src/api/ApiError.js`). On a 401 with `TOKEN_EXPIRED` or `AUTH_REQUIRED` (the browser drops the expired access cookie, so the server usually reports `AUTH_REQUIRED`), it runs one shared refresh and retries the request once. `/auth/*` URLs never trigger a refresh. `REFRESH_CONFLICT` (another tab rotated the tokens) retries the refresh once. If the refresh fails, it calls the handler from main.jsx, which dispatches `sessionExpired`. The client must not import the store (circular import).
- **Per-resource API modules** (`src/api/*.api.js`) unwrap `res.data.data`.
- **`features/auth/authSlice.js`**: `status` is `idle → checking → authenticated | unauthenticated`. The backend signs in any role, but `signIn`/`restoreSession` sign out and reject anyone who isn't `RESTAURANT_OWNER`. Thunks reject with plain `{ code, message, details }` objects (Redux state must stay serializable). Register doesn't sign the user in.
- **Routing (`src/routes/`)**: `router.jsx` uses `createBrowserRouter` with two guard layout routes. `PrivateRoute` shows a loader while the session check runs, then redirects signed-out users to `/login` with `state.from`. `PublicRoute` (login, register) sends signed-in users to `state.from` or `/`. Pages don't navigate after sign-in themselves: the guard redirects when the auth status changes. Path constants live in `paths.js`.
- **Layouts**: `DashboardLayout` (Mantine `AppShell`; sidebar items come from `NAV_ITEMS` in that file) and `AuthLayout`.
- **Forms**: `@mantine/form` in uncontrolled mode. Server validation errors (`details: [{ field, message }]`) go to `form.setErrors(toFormErrors(details))` from `src/utils/formErrors.js`. Client-side rules copy core-api's zod schemas, which stay the source of truth.

## Talking to the backend

- Always call the API through the shared `api` client, which uses relative `/api/v1` URLs. `vite.config.js` proxies every `/api` request to `CORE_API`, so the browser only ever talks to `localhost:3000`.
- The proxy keeps the full request path and only swaps the host. `CORE_API` must therefore be the backend origin only (e.g. `http://localhost:8000`), with no `/api/v1` suffix. core-api mounts its routes at `/api/v1/auth`, `/api/v1/rider` and `/api/v1/restaurant`.
- `CORE_API` is read in the config with `loadEnv(mode, process.cwd(), '')` from `.env.<mode>`. It has no `VITE_` prefix on purpose: only the proxy uses it, and it shouldn't be bundled into client code. Client-side variables need the `VITE_` prefix and are read with `import.meta.env`.
- The proxy only exists while `npm run dev` runs. A production build needs a reverse proxy for `/api` or a full API URL (`.env.production` is currently empty).
- core-api responses look like `{ success: true, data }` or `{ success: false, error: { code, message, details? } }`.
- `.gitignore` ignores `.env.*` and `*.local`, so env files aren't committed.
