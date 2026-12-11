import type { SupabaseClient } from "@supabase/supabase-js";
import getTimeSlotSettings, {
  DEFAULT_TIME_SLOT_SETTINGS,
} from "@/lib/supabase/services/booking/get-time-slot-settings.service";

describe("getTimeSlotSettings", () => {
  it("uses business defaults for outdoor without querying UUID columns", async () => {
    const supabase = new Proxy({}, {
      get: () => {
        throw new Error("Outdoor settings must not access Supabase");
      },
    }) as SupabaseClient;

    await expect(getTimeSlotSettings(supabase, "outdoor")).resolves.toEqual(DEFAULT_TIME_SLOT_SETTINGS);
  });

  it.each(["studio", "cyclorama"])("resolves the %s slug before querying UUID-backed slot settings", async (spaceSlug) => {
    const queriedTables: string[] = [];
    const queriedValues: Array<[string, string]> = [];
    const supabase = {
      from(table: string) {
        queriedTables.push(table);
        const query = {
          select: () => query,
          eq(column: string, value: string) {
            queriedValues.push([column, value]);
            return query;
          },
          maybeSingle: async () => table === "space_types"
            ? { data: { id: "123e4567-e89b-42d3-a456-426614174000" }, error: null }
            : { data: { slot_duration: 30, work_start_time: "08:00:00", work_end_time: "20:00:00" }, error: null },
        };
        return query;
      },
    } as unknown as SupabaseClient;

    await expect(getTimeSlotSettings(supabase, spaceSlug)).resolves.toEqual({
      slot_duration: 30,
      work_start_time: "08:00:00",
      work_end_time: "20:00:00",
    });
    expect(queriedTables).toEqual(["space_types", "time_slots"]);
    expect(queriedValues).toEqual([
      ["space_key", spaceSlug],
      ["space_type_id", "123e4567-e89b-42d3-a456-426614174000"],
    ]);
  });
});
