# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.## Quick Reference

- **[Project Overview](/.claude/rules/00-overview.md)** — what Outwin is, refactor governance, current status
- **[Commands](/.claude/rules/01-commands.md)** — dev, build, test, image optimization commands
- **[Architecture](/.claude/rules/02-architecture.md)** — path aliases, directory structure, component organization
- **[Route Groups](/.claude/rules/03-routes.md)** — `(main)`, `(dashboard)`, `(auth)`, standalone routes
- **[Authentication](/.claude/rules/04-auth.md)** — server/client auth, RLS policies, role checks
- **[Supabase Data Layer](/.claude/rules/05-supabase.md)** — clients, services, schemas, migrations
- **[Internationalization](/.claude/rules/06-i18n.md)** — next-intl setup and usage
- **[Known Issues](/.claude/rules/07-known-issues.md)** — critical bugs, duplicate code, dead files

## How to Use These Rules

Each rule file focuses on a specific area. Read the relevant file(s) before making changes in that area:

- Working on routes? Read `03-routes.md`
- Adding auth logic? Read `04-auth.md`
- Touching Supabase code? Read `05-supabase.md`
- Encountering unexpected behavior? Check `07-known-issues.md`

## Critical Reminders

1. **Preserve existing design** — colors, typography, layout, UX (constitution requirement)
2. **Visual regression must be 0%** — run Playwright tests after component moves
3. **Use `sanityFetch`** — never call `@sanity/client` directly
4. **RLS enforces security** — client-side role checks are UI convenience only
5. **Check known issues** — avoid duplicate/dead code paths

## Additional Documentation

- Constitution: `.specify/memory/constitution.md` (v1.0.0)
- Refactor spec: `specs/001-frontend-refactor/spec.md`
- Task list: `specs/001-frontend-refactor/tasks.md`
- Data model: `specs/001-frontend-refactor/data-model.md`
- Plan (incomplete): `specs/001-frontend-refactor/plan.md`
ew
  `src` service set and
  `src` — check these are still in sync before
  extending booking flows.
