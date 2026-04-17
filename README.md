# Befree SaaS — Phase 1

A production-ready Next.js (App Router) SaaS starter with MySQL + Sequelize,
bcrypt password hashing and JWT authentication.

## Stack
- Next.js 14 (App Router, Server Components + Route Handlers)
- MySQL via Sequelize 6 (`mysql2` driver)
- bcryptjs for password hashing
- jsonwebtoken for JWT auth
- Tailwind CSS for styling

## Folder layout
```
app/
  api/auth/
    register/route.js   POST /api/auth/register
    login/route.js      POST /api/auth/login
    me/route.js         GET  /api/auth/me        (protected)
    logout/route.js     POST /api/auth/logout
  login/page.js         Login UI
  register/page.js      Register UI
  dashboard/page.js     Protected server-rendered dashboard
  page.js               Landing page
  layout.js, globals.css
lib/
  db.js                 Sequelize bootstrap + connection helper
models/
  User.js               `befree_users` model (hashing hooks, scopes)
middleware/
  auth.js               JWT sign/verify + requireAuth() route wrapper
```

## Getting started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env.local
   # edit DB_* and JWT_SECRET
   ```

3. **Create the database** (tables sync automatically in dev)
   ```sql
   CREATE DATABASE befree CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

4. **Run the dev server**
   ```bash
   npm run dev
   ```
   Open http://localhost:3000.

On first request the app calls `connectDB()` which authenticates and, in
non-production, runs `sequelize.sync()` to create the `befree_users` table.
For production, replace the implicit sync with proper migrations.

## API

### Register — `POST /api/auth/register`
```json
{ "name": "Ada", "email": "ada@example.com", "password": "secret12" }
```
Returns `{ user, token }` and sets an `httpOnly` `token` cookie.

### Login — `POST /api/auth/login`
```json
{ "email": "ada@example.com", "password": "secret12" }
```
Returns `{ user, token }` and sets an `httpOnly` `token` cookie.

### Me — `GET /api/auth/me` (protected)
Send the JWT via `Authorization: Bearer <token>` or rely on the cookie.
Returns `{ user }`.

### Logout — `POST /api/auth/logout`
Clears the cookie.

## Protecting routes

Server components can use the helper pattern from `app/dashboard/page.js`:
```js
import { cookies } from 'next/headers';
import { verifyToken } from '@/middleware/auth.js';

const decoded = verifyToken(cookies().get('token')?.value);
if (!decoded?.sub) redirect('/login');
```

API handlers can wrap themselves with `requireAuth`:
```js
import { requireAuth } from '@/middleware/auth.js';

export const GET = requireAuth(async (req, { user }) => {
  return Response.json({ user: user.toSafeJSON() });
});
```

## Security notes
- Passwords are hashed with bcrypt (configurable rounds via `BCRYPT_SALT_ROUNDS`).
- JWTs are signed with `JWT_SECRET` and expire per `JWT_EXPIRES_IN` (default 7d).
- Tokens are stored in `httpOnly`, `sameSite=lax` cookies; `secure` in production.
- The `User` model's default scope excludes `password`; login uses the
  `withPassword` scope explicitly.
