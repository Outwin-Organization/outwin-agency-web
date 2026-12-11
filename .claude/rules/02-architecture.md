# Architecture

## Path Aliases

Configured in `tsconfig.json` / `jest.config.js`:

- `@/*` → `src/*`
- `@/components/*`
- `@/features/*`
- `@/lib/*`
- `@/types/*`
- `@/shared/*`
- `@/hooks/*`
- `@/providers/*`

## Directory Structure

### Routes: `src/app/`

**Keep route files thin.** Fetch/compose in `src/app/`, pass props down to feature/UI components.

### Features: `src/features/[domain]/`

Business logic per domain (blog, clients, contact, home, newsletter, projects, services, studio,
studio-admin, auth). Each typically split into:

- `actions/` — Next.js server actions (`"use server"`)
- `components/` — domain-specific UI
- `data/` — data fetching
- `hooks/` — domain-specific hooks

**This is where domain-specific behavior belongs — not in `src/app/`.**

### Layouts: `src/components/layouts/`

Site-wide chrome: Navbar, Footer, NewsletterForm

### UI Components: `src/components/ui/`

Reusable presentational primitives (shadcn-style):

- badge, button, card, dialog, dropdown-menu, input, sheet, table, tabs
- `ContentRenderer` for Sanity Portable Text
- Exported through `index.ts` barrel files

### Studio Components: `src/components/studio/`

Presentational components for the booking-studio admin dashboard:

- bookings, calendar, dashboard, layout, shared
- Consumed by `src/app/(dashboard)/studio/*`

### Sanity Integration: `src/lib/sanity/`

**The only Sanity access point:**

- `client.js` exports:
  - `sanityFetch` — retrying fetch wrapper with dev/prod cache strategy, ISR via `revalidate`,
    `SanityAPIError`
  - `urlFor` — for image URLs
- `queries.js` — GROQ queries

**Always go through `sanityFetch`, don't call `@sanity/client` directly elsewhere.**

### Studio Config: `src/features/studio/`

- Sanity Studio config (`sanity.config.ts`)
- All `schemaTypes/` (post, project, service, client, siteSettings, page schemas, etc.)
- **Currently unreachable from any route** — see known issues

### Legacy Shared: `src/shared/`

Pre-refactor legacy components/providers kept behind stable exports during incremental migration:

- `QueryProvider`, `AuthProvider`, `AppProvider`
- `Button`, `AnimatedCounter`, etc.

**Prefer `src/components/ui` and `src/features/*` for new work.**

Only touch `src/shared` when consolidating/migrating existing usages.

### Types: `src/types/sanity/`

Shared TypeScript shapes for CMS content.
