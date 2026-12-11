import { createClient as createSupabaseClient } from "@supabase/supabase-js"

/**
 * Service-role Supabase client — for server-only code with no user session
 * (cron jobs, background jobs). Bypasses RLS entirely, unlike client.ts
 * (browser, anon key + user session) and server.ts (SSR, anon key + cookie
 * session). Never import this into client components or anything reachable
 * from the browser bundle.
 */
export function createServiceClient() {
    return createSupabaseClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!,
        {
            auth: {
                autoRefreshToken: false,
                persistSession: false,
            },
        }
    )
}
