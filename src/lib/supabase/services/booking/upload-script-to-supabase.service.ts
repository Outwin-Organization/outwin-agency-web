import type { SupabaseClient } from "@supabase/supabase-js";

export async function uploadScriptToSupabaseService(
    supabase: SupabaseClient,
    fileBuffer: Buffer,
    fileName: string,
    mimeType: string
) {
    const fileExt = fileName.split(".").pop()?.toLowerCase() || "bin";
    const uniqueName = `${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${fileExt}`;
    const filePath = `scripts/${uniqueName}`;

    const { data, error } = await supabase.storage
        .from("booking-scripts")
        .upload(filePath, fileBuffer, {
            contentType: mimeType,
            upsert: false,
        });

    if (error) {
        throw new Error(`Supabase Storage Error: ${error.message}`);
    }

    const { data: publicUrlData } = supabase.storage
        .from("booking-scripts")
        .getPublicUrl(filePath);

    return {
        publicUrl: publicUrlData.publicUrl,
        path: data.path,
    };
}