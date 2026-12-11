# Outwin Frontend

Outwin is a Next.js marketing site backed by Sanity CMS. The frontend is organized so routes compose domain features, features own business logic, and reusable UI remains presentational.

## Development

```bash
npm run dev
```

Open `http://localhost:3000`.

## Validation

```bash
npx tsc --noEmit --incremental false
npm run lint
npm test
npx playwright test
```

Playwright visual snapshots live in `tests/visual`.

## Architecture

- `src/app`: Next.js routes, layouts, route metadata, and route-level composition.
- `src/features`: domain features with business logic, state, actions, hooks, and domain components.
- `src/components/layouts`: site-level layout components such as navigation and footer.
- `src/components/ui`: reusable presentational UI entrypoint.
- `src/lib/sanity`: centralized Sanity client, fetch helpers, and GROQ queries.
- `src/types/sanity`: shared TypeScript shapes for CMS content.
- `src/shared`: legacy shared utilities and components kept behind stable exports during incremental refactors.

## Refactor Rules

- Keep Sanity CMS as the source of truth for managed content.
- Keep route files thin: fetch or compose data in `src/app`, then pass props to feature/UI components.
- Put domain-specific behavior in `src`.
- Put reusable visual primitives behind `src/components/ui`.
- Run visual regression tests after moving components to confirm layouts remain unchanged.
