# Phase 0: Research & Technical Decisions

## 1. Visual Regression Tooling
- **Decision**: Playwright
- **Rationale**: The specification requires automated visual regression testing to guarantee 0% difference. Playwright has built-in visual comparison features that are easy to integrate into Next.js projects locally and on CI without adding third-party SaaS dependencies initially.
- **Alternatives considered**: Chromatic (excellent but tied to Storybook, which isn't mentioned in the current stack), Percy (also great but is a paid SaaS).

## 2. Testing Frameworks
- **Decision**: Jest + React Testing Library for unit tests; Playwright for visual/E2E tests.
- **Rationale**: `package.json` already contains `jest` and `@testing-library/react`. We will keep these and add Playwright for the visual regression requirement.
- **Alternatives considered**: Migrating to Vitest (unnecessary rewrite, violates constitution).

## 3. Business Feature Organization
- **Decision**: Loose domain-based folders (e.g., `features/marketing`, `features/about`).
- **Rationale**: As decided in the clarification phase, this avoids the overhead of strict Feature-Sliced Design (FSD) while providing the necessary modularity.
- **Alternatives considered**: Feature-Sliced Design (rejected as too complex for a marketing site).
