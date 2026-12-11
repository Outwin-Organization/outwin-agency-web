# Outwin Ads Architecture & Developer Guide

## 1. Overview
This project is a **npm workspaces monorepo**. The marketing site is **Next.js 15 (App Router)** in `apps/web`, and Sanity Studio lives in `apps/studio`.

## 2. Directory Structure

```
Outwin/
├── apps/
│   ├── web/                 # Next.js frontend (package: outwin-frontend)
│   │   └── src/
│   │       ├── app/         # App Router pages & components
│   │       └── lib/         # Shared utilities & data layer
│   └── studio/              # Sanity Studio (package: outwin-studio)
├── docs/                    # Project documentation
└── package.json             # Root workspace scripts (turbo)
```

### `apps/web/src/lib/data/` (Unified Data Layer)
All data fetching logic resides here. Components should **never** define large hardcoded data arrays directly.
- **`projects.js`**: Portfolio projects.
- **`blogs.js`**: Blog posts.
- **`services.js`**: Services and related projects.

**Standard API Pattern:**
Each data module must export at least:
```javascript
export const getAll = () => { ... }
export const getBySlug = (slug) => { ... } // or getById
```

### `apps/web/src/app/components/` (UI Components)
- Organizes components by feature (e.g., `Projects/`, `Services/`) or common UI (`ui/`).
- Components should receive data via props or fetch using the `lib/data` layer if they are Server Components.

## 3. Coding Standards

### Imports
- Prefer `@/lib/...` for data and utilities (`@` maps to `apps/web/src/`).
- From nested route segments (e.g. `app/(marketing)/services/[slug]/`), use `../../../components/...` to reach `src/app/components/`.

### Data Fetching
- Use `lib/data` functions in Server Components (`page.jsx`).
- Pass data down to Client Components as props.
- **Do not** import data files directly in Client Components if possible; prefer passing props to keep components pure.

### Styling
- Use **Tailwind CSS** for formatting.
- Ensure responsive design (mobile-first approach).

### Icons
- Use simple SVG icons or a consistent icon library. Avoid mixing multiple huge icon libraries if unneeded.

## 4. Verification
From the repo root:
```bash
npm run build
```
Or from `apps/web`:
```bash
npm run build
npm run lint
```

## 5. Future Improvements
- Migrate `lib/data` to fetch from Sanity CMS fully (currently hybrid/hardcoded structure ready for CMS swap).
- Implement comprehensive unit tests using Jest.
