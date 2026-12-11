import type { SupabaseClient } from "@supabase/supabase-js";

type GetFieldOptions = {
    table: string;
    field: string;
    where: string;
    equals: string | number | boolean;
};

export async function getFieldValue<T>(
    supabase: SupabaseClient,
    { table, field, where, equals }: GetFieldOptions
): Promise<T | null> {
    const { data, error } = await supabase
        .from(table)
        .select(field)
        .eq(where, equals)
        .maybeSingle();

    if (error) {
        console.error(
            `[Supabase] Failed to fetch ${field} from ${table}`,
            error
        );
        throw error;
    }

    if (!data) return null;

    return data[field as keyof typeof data] as T;
}