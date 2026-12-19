# Voltix Web

[Français](README.md) · **English**

The storefront and back office of **Voltix**, a French-language electronics e-commerce site. It is a portfolio project built with Next.js and talks to the separate `voltix-api` (NestJS) service.

The interface is in French and uses the formal "vous". Code, comments and commits are in English.

## Features

**Storefront**

- Home page, category and brand catalog with filters, product pages with variants and reviews
- Search and product comparison
- Cart, checkout and payment with Stripe (test mode only)
- Static pages (about, delivery, legal)

**Customer account**

- Sign up, sign in and session handling
- Order history and order detail, with cancellation while it is still allowed
- Profile and addresses

**Back office (`/admin`, admin role only)**

- Dashboard with key figures
- Products, variants, categories and attribute definitions, brands, images
- Stock movements
- Orders, with status changes
- Customer review moderation

## Tech stack

| Area          | Choice                                                            |
| ------------- | ----------------------------------------------------------------- |
| Framework     | Next.js 16 (App Router, Turbopack), React 19                      |
| Language      | TypeScript 6, strict mode                                         |
| Styling       | Tailwind CSS 4, shadcn-style components, `lucide-react`, `sonner` |
| Validation    | Zod 4 (every API answer is parsed before use)                     |
| Tests         | Vitest 5, Testing Library                                         |
| Code quality  | ESLint 9, Prettier, Husky, lint-staged, commitlint                |
| Package setup | pnpm 12.29.0, Node.js 26.15.0 (both pinned)                       |

## How it fits together

- **The API is not called from the browser directly.** Browser requests go to this app's own origin and a proxy forwards them to the API. Server components call the API with an absolute URL.
- **One request layer.** `apiRequest` and `apiCommand` build the URL, send JSON or multipart bodies, turn failures into a typed `ApiError` and validate answers with Zod.
- **Session.** A small external store (`useSession`) holds the signed-in user. A request refused with 401 outside `/auth` resets it, so stale sessions do not linger.
- **List views** keep their filters and page in the URL, load data with an `AbortController` and show loading and error states.
- **Accessibility.** Skip link, labelled landmarks, and a shared hook gives every dialog a focus trap, an Escape rule, a scroll lock and focus return.
- **Admin** uses its own shell (sidebar, top bar, drawer on mobile) and a guard that redirects visitors who are signed out and refuses non-admin accounts. The product editor warns before you leave with unsaved changes.

## Getting started

### Requirements

- Node.js **26.15.0** (see `.nvmrc`) and pnpm **12.29.0**
- A running `voltix-api` (default `http://localhost:4000`) with its database

### Install and run

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

The site is then served on <http://localhost:3000>. To use the back office, sign in with an account that has the admin role in the API.

### Environment variables

Server-side only. Never prefix them with `NEXT_PUBLIC_`.

| Variable                | Required | Description                                                         |
| ----------------------- | -------- | ------------------------------------------------------------------- |
| `API_URL`               | yes      | Where `voltix-api` listens (the web proxy calls it from the server) |
| `SITE_URL`              | yes      | Public address of this site (metadata and absolute links)           |
| `CLOUDINARY_CLOUD_NAME` | no       | Cloudinary cloud name for product images. Empty shows placeholders  |

`.env.example` lists them, and a test keeps it in step with the schema in `src/lib/env.ts`. Real values go in `.env.local`, which Git ignores. Never commit secrets.

## Scripts

| Script               | What it does                                    |
| -------------------- | ----------------------------------------------- |
| `pnpm dev`           | Starts the development server                   |
| `pnpm build`         | Builds for production                           |
| `pnpm start`         | Serves the production build                     |
| `pnpm lint`          | ESLint, no warnings allowed                     |
| `pnpm typecheck`     | `tsc --noEmit`                                  |
| `pnpm format`        | Formats the code with Prettier                  |
| `pnpm format:check`  | Checks formatting without changing files        |
| `pnpm test`          | Runs the test suite once                        |
| `pnpm test:watch`    | Runs tests in watch mode                        |
| `pnpm test:coverage` | Runs tests with a coverage report               |
| `pnpm api:types`     | Regenerates the API types from the OpenAPI spec |

## Project structure

```
src/
  app/          Routes (App Router): storefront, account, admin, API proxy
  components/   Shared UI: ui/ (buttons, pills), layout/, account/, admin/
  features/     Per-domain code: schemas, API calls, formatting, pure logic
  lib/          API client, env, routes, shared hooks and helpers
openapi/        The API's OpenAPI spec
```

## Quality

- **Tests** sit next to the code (`*.spec.ts`, `*.spec.tsx`). Pure logic runs in Node, components in jsdom.
- **Git hooks:** before each commit, lint-staged runs ESLint and Prettier on staged files, and commitlint checks the message.
- **Commits** follow [Conventional Commits](https://www.conventionalcommits.org/), with body lines under 100 characters.
- **CI** (`.github/workflows/ci.yml`) runs the format check, lint, typecheck, tests and build on every push to `main` and on pull requests.

## Related repositories

- `voltix-api`: the NestJS REST API (PostgreSQL, Redis, Stripe)
- `voltix-deploy`: deployment configuration (planned)

## Notes

- Payments run in Stripe **test mode** only. Use Stripe's test cards.
- This is a demonstration project: products, prices and orders are not real.
