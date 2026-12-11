# Authentication & Authorization

## Server-Side Route Guarding

`StudioAdminLayout` (`src/components/studio/layout/StudioAdminLayout.tsx`):

- Used by `(dashboard)/studio/layout.tsx`
- Async Server Component
- Calls `fetchUser` / `fetchProfile`
- Redirects:
  - → `/login` if no session
  - → `/` if role not in `studio_manager` / `account_manager` / `management`

## Client-Side Profile Access

`src/app/layout.tsx`:

- Fetches user profile server-side on every request
- Passes into `AppProvider` → `AuthProvider`
- Makes `useCurrentProfile()` available client-side anywhere

### `useCurrentProfile()` Hook

Location: `src/features/auth/hooks/useCurrentProfile.ts`

Provides UI-level role checks:

- `isManagement`
- `isStudioManager`
- `isAccountManager`

**⚠️ IMPORTANT: Actual enforcement is RLS policies in Supabase, not this hook.**

Treat client-side role checks as UI convenience only.

## Auth Hooks

Location: `src/lib/auth/hooks/`

- `useLogin.ts`
- `useRegister.ts`

Client-side auth hooks using `@tanstack/react-query` + `sonner` toasts, validated against
`src/lib/schemas/inputs/*.schema.ts`.
