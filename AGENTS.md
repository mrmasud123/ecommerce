# Monorepo layout

npm workspaces + Turborepo. Run `npm install` once at the root.

- `apps/web` — public storefront (customers and vendors), Next.js, port 3000
- `apps/admin` — admin panel, Next.js, port 3001
- `apps/api` — REST API used by web and admin, NestJS, port 4000, routes under `/api`
- `packages/types` — TypeScript types shared by all apps (types only; import with `import type`)

Each app has its own AGENTS.md with framework-specific notes.

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
