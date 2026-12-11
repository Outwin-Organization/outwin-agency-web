import { createSupabaseServerClient } from "@/lib/supabase/server";
import fetchCalendarData, { defaultCalendarRange } from "@/lib/supabase/services/booking/fetch-calendar-data.service";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";

export default async function CalendarLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const queryClient = new QueryClient();
    const supabase = await createSupabaseServerClient();
    const range = defaultCalendarRange();

    await queryClient.prefetchQuery({
        queryKey: ["studio-admin", "calendar-data", range.from, range.to],
        queryFn: () => fetchCalendarData(range, supabase),
    });

    return (
        <div className="flex flex-col h-full w-full bg-studio-background p-6 gap-6">
            <div className="flex-1 flex min-h-0 gap-4">
                <HydrationBoundary state={dehydrate(queryClient)}>
                    {children}
                </HydrationBoundary>
            </div>
        </div>
    );
}
