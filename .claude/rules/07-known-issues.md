# Known Issues & Non-Obvious State

## Critical Issues

### 1. Sanity Studio Route Missing

**Status:** `src/app/studio/[[...index]]/page.tsx` and its layout were deleted.

- `/studio` now resolves to `(main)/studio` — a **marketing landing page** for the physical studio
- `src/features/studio/` (Sanity Studio config + schemas) still exists but has **no route**
- **Impact:** Sanity content editing is currently broken
- **Fix needed:** Add a catch-all route under a path that doesn't collide with `(main)/studio`

### 2. Middleware Import Fixed

- `securityHeaders`/`corsConfig` now correctly import from `@/lib/utils/security/config`
- `src/lib/security/constants.js` still exists but is orphaned (nothing imports it)
- **Don't resurrect that path**
- Check `corsConfig.allowedOrigins` (`outwindigital.com` vs `outwinads.com`) before trusting
  it's the current production domain

## Duplicate Code

### 3. Duplicate `useProjects` Hooks

**Correct version:** `src/features/projects/hooks/useProjects.js`

- Imports `queryKeys` from `@/shared/providers/QueryProvider`

**Duplicate (don't use):** `src/features/hooks/useProjects.js`

- Imports from non-existent `@/app/providers/QueryProvider`
- Neither copy is currently imported anywhere in `src/`

### 4. Misnamed Supabase Service File

**File:** `src/lib/supabase/services/auth/account_manegares/fetch_all_studioManagers.service.ts`

- Misnamed duplicate of `studio_manegares/fetch_all_studioManagers.service.ts`
- Both files now only contain commented-out functions
- Neither exports anything live

### 5. Dead Data Layer Files

**Don't use these:**

- `src/lib/data/`
- `src/lib/api/projects.js`

Only imported by the dead `src/features/hooks/useProjects.js` above.

**Actually-wired data modules:**

- `src/features/blog/data/blogs.js`
- `src/features/projects/api/projects.js`
- `src/features/services/data/servicesData.js`
- `src/features/services/data/services.js` (note: separate from above)
- Portfolio uses `sanityFetch` directly in `(main)/portfolio/page.jsx`

### 6. Duplicate Logger

**Correct version:** `@/lib/utils/logger` — actually imported across the app

**Unused duplicate:** `src/lib/logger.js`

## Incomplete Documentation

### 7. Plan Template Unfilled

`specs/001-frontend-refactor/plan.md` still has template placeholders:

- `[FEATURE]`
- `[###-feature-name]`
- `[DATE]`

Only Technical Context and Constitution Check sections were filled in.

**Don't treat it as a polished planning artifact.**

## Miscellaneous

### 8. Stray Dependency

`package.json` has:

- `sonner` — real, used for toasts ✓
- `sooner` — typo'd package, unused ✗

Safe to remove `sooner` when next touching dependencies.

### 9. Generated File in Repo

`repomix-output.xml` at repo root — stray generated file, not meant to be committed.

**Action:** gitignore it rather than checking it in.

### 10. Active Modification Zone

These files are under active modification — check sync before extending booking flows:

- `src/features/studio-admin/AddBookingModal`
- `src/features/studio-admin/useBookingStatus`
- `src/features/studio-admin/useCalendarData`
- `src/features/studio-admin/useExpiryCountdown`
- `src/lib/supabase/services/booking/` (new service set)
- `src/lib/schemas/inputs/booking-form-inputs.schema.ts`
