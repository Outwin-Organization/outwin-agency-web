import { createServiceClient } from "@/lib/supabase/service";

export default async function getBookingStatusId(
    statusKey: string,
    supabaseClient?: ReturnType<typeof createServiceClient>
): Promise<string> {
    const client = supabaseClient ?? createServiceClient();

    const { data, error } = await client
        .from("booking_statuses")
        .select("id")
        .eq("status_key", statusKey)
        .maybeSingle();

    if (error) {
        throw new Error(`تعذر التوصل إلى معرف حالة الحجز: ${error.message}`);
    }

    if (!data?.id) {
        throw new Error(`حالة الحجز المطلوب (${statusKey}) غير موجودة.`);
    }

    return data.id;
}
