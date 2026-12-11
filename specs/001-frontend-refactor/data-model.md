# Data Model

This is a frontend refactoring task. The "data" being modeled consists of the React component hierarchy and file structure taxonomy rather than database schemas. Sanity CMS schemas remain unchanged.

## Entities

1. **Page Route (`app/`)**
   - **Fields**: Path (URL), Next.js specific files (`page.tsx`, `layout.tsx`).
   - **Responsibility**: Data fetching (Server Components) and passing props down to Features.

2. **Feature Component (`features/[domain]/`)**
   - **Fields**: React components, hooks, local utilities.
   - **Responsibility**: Domain-specific business logic. Combines multiple UI components.

3. **UI Component (`components/ui/`)**
   - **Fields**: React functional components, styled-components/tailwind classes.
   - **Responsibility**: Purely presentational. Accepts raw data props, emits events via callbacks. No data fetching.
