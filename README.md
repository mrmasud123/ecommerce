# Ecommerce (multi-vendor)

One repository, three apps:

| App | Folder | Stack | Dev URL |
|---|---|---|---|
| Storefront (customers + vendors) | `apps/web` | Next.js | http://localhost:3000 |
| Admin panel | `apps/admin` | Next.js | http://localhost:3001 |
| API | `apps/api` | NestJS | http://localhost:4000/api |

Shared code lives in `packages/` (`packages/types` holds the TypeScript types all three apps use).

## Database (first time only)

The API uses PostgreSQL through Prisma. Create the database user and database once
(the password is read from `apps/api/.env`):

```bash
cd apps/api
PASS=$(grep ^DATABASE_URL .env | sed -E 's#.*://ecommerce:([^@]*)@.*#\1#')
sudo -u postgres psql -c "CREATE ROLE ecommerce WITH LOGIN CREATEDB PASSWORD '$PASS';" \
                      -c "CREATE DATABASE ecommerce OWNER ecommerce;"
cd ../..
npm run db:migrate --workspace=api   # creates the tables
```

After changing `apps/api/prisma/schema.prisma`, run `npm run db:migrate --workspace=api` again.
`npm run db:studio --workspace=api` opens a browser view of the data.

## Admin access

The admin panel (http://localhost:3001) only lets in accounts with the `ADMIN` role.
No admin is hard-coded: the first one is created by the database seeder.

### First admin (fresh database)

Run the seeder from the repo root. It asks for a name, email and password:

```bash
npm run db:seed --workspace=api
```

Then log in at http://localhost:3001/login with that email and password.

On a server, put the details in `apps/api/.env` instead of typing them:

```bash
ADMIN_NAME="Store Owner"
ADMIN_EMAIL=owner@example.com
ADMIN_PASSWORD=a-long-password
```

and deploy with (after `npm run build --workspace=api`):

```bash
npm run db:deploy --workspace=api   # applies migrations, then runs the seeders
```

The seeders are safe to run on every deploy. Once an admin exists and `ADMIN_EMAIL` is
not set, the admin seeder does nothing. If the email already has an account, the seeder
makes that account an admin and leaves its password alone. Remove `ADMIN_PASSWORD` from
the server once the admin exists.

Seeders are listed in `apps/api/src/database/seeders/index.ts`. Run just one with
`npm run db:seed --workspace=api -- admin`.

### More admins

Promote an account that already signed up on the website:

```bash
npm run make-admin --workspace=api -- someone@example.com
```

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
