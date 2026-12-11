import { createServiceClient } from "@/lib/supabase/service";

export default async function getPaymentStatusId(
    statusKey: string,
    supabaseClient?: ReturnType<typeof createServiceClient>
): Promise<string> {
    const client = supabaseClient ?? createServiceClient();

    const { data, error } = await client
        .from("payment_statuses")
        .select("id")
        .eq("status_key", statusKey)
        .maybeSingle();

    if (error) {
        throw new Error(`تعذر التوصل إلى معرف حالة الدفع: ${error.message}`);
    }

    if (!data?.id) {
        throw new Error(`حالة الدفع المطلوبة (${statusKey}) غير موجودة.`);
    }

    return data.id;
}
