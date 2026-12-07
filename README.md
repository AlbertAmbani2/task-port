# Task App

A role-based task management demo built with React, TypeScript, React Router and
styled-components. The app runs entirely in the browser and uses `localStorage`
as its mock backend.

> This project is a front-end demo, not a production system. Authentication and
> authorization are enforced client-side and must be replaced by a real backend
> before handling real data (see "Security notes").

## Available Scripts

### `yarn start`

Runs the app in development mode with Vite.
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

### `yarn build`

Builds the production bundle to the `build` folder.

### `yarn preview`

Serves the production build locally.

### `yarn test`

Runs the Vitest test suite once. Use `yarn test:watch` for watch mode.

### `yarn typecheck`

Runs the TypeScript compiler in check-only mode.

## Roles

- **Admin** (`/admin`): manage users and roles, create/manage tasks.
- **Manager** (`/manager`): create departments, assign employees, create/edit/delete tasks.
- **Employee** (`/employee`): view assigned tasks and update their status.

## Admin provisioning

No credentials are committed to the repository. To provision the first admin,
create a local `.env` file (see `.env.example`) with:

```
VITE_ADMIN_USERNAME=your-admin-username
VITE_ADMIN_PASSWORD=your-strong-password
```

The password is hashed before it is stored. Demo employees are loaded from
JSONPlaceholder and keep their original demo credentials.

## Security notes

- Passwords are hashed (SHA-256) before being persisted; plaintext passwords are
  never stored or rendered.
- The session user is stored without credential material.
- All role dashboards are protected by `ProtectedRoute`.
- Dependencies are kept current; run `yarn audit` and `yarn typecheck` in CI.
- For real deployments, move authentication, authorization and data storage to a
  server with Argon2/bcrypt hashing, HttpOnly session cookies and server-side
  role/ownership checks.
