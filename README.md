# Ecommerce (multi-vendor)

One repository, three apps:

| App | Folder | Stack | Dev URL |
|---|---|---|---|
| Storefront (customers + vendors) | `apps/web` | Next.js | http://localhost:3000 |
| Admin panel | `apps/admin` | Next.js | http://localhost:3001 |
| API | `apps/api` | NestJS | http://localhost:4000/api |

Shared code lives in `packages/` (`packages/types` holds the TypeScript types all three apps use).

## Database (first time only)

The API talks to PostgreSQL with plain SQL through the `pg` package (no ORM).
Create the database user and database once (the password is read from `apps/api/.env`):

```bash
cd apps/api
PASS=$(grep ^DATABASE_URL .env | sed -E 's#.*://ecommerce:([^@]*)@.*#\1#')
sudo -u postgres psql -c "CREATE ROLE ecommerce WITH LOGIN PASSWORD '$PASS';" \
                      -c "CREATE DATABASE ecommerce OWNER ecommerce;"
cd ../..
npm run db:migrate --workspace=api   # creates the tables
```

### Changing the database

Tables are created by the SQL files in `apps/api/db/migrations/`, applied in filename order.
To change the database, add the next numbered file (for example `002_create_products.sql`)
and run `npm run db:migrate --workspace=api` again. Each file runs only once; applied files are
recorded in the `schema_migrations` table. Never edit a file that has already been applied.

Queries live in the services (for example `apps/api/src/users/users.service.ts`) and go through
`DatabaseService` (`apps/api/src/database/database.service.ts`). Always pass values as `$1, $2, ...`
parameters, never by pasting them into the SQL string.

## Admin access

The admin panel (http://localhost:3001) only lets in accounts with the `ADMIN` role.
To make yourself an admin:

1. Sign up on the website: http://localhost:3000/signup
2. Promote that account (from the repo root):

   ```bash
   npm run make-admin --workspace=api -- you@example.com
   ```

3. Log in at http://localhost:3001/login with the same email and password.

## Getting started

```bash
npm install          # once, at the root — installs every app
npm run dev          # runs web, admin and api together
```

Or run one app at a time:

```bash
npm run dev:web
npm run dev:admin
npm run dev:api
```

Copy each app's `.env.example` to `.env` (API) or `.env.local` (Next.js apps) if you need to change the defaults.

## Adding a package to one app

```bash
npm install <package> --workspace=admin
```
