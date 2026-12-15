import type { SupabaseClient } from '@supabase/supabase-js';
import { normalizeServiceReference } from '@/lib/booking/session-catalog';
import { getBookingSetupLabel } from '@/lib/booking/setup-options';
import {
  isBookingRequirementsSnapshot,
  readBookingRequirementsSnapshot,
} from '@/lib/booking/requirements-snapshot';
import fetchAllPriceConfigs from '@/lib/supabase/services/prices/fetch-all-price-configs.service';

export type BookingCatalogRecord = { id: string; key: string; label: string };
type CatalogRow = BookingCatalogRecord & { englishLabel: string };
export type BookingCatalogReference = {
  space: string | null | undefined;
  service?: string | null;
  setup?: string | null;
};
export type BookingCatalogLabels = {
  space_name?: string | null;
  service_name?: string | null;
  setup_name?: string | null;
};
type CatalogBooking = Parameters<typeof readBookingRequirementsSnapshot>[0] & {
  space_type_id?: string | null;
  service_id?: string | null;
  setup_id?: string | null;
};

async function fetchCatalogs(supabase: SupabaseClient) {
  const results = await Promise.all([
    supabase.from('space_types').select('id, space_key, space_name_ar, space_name_en'),
    supabase.from('services').select('id, service_key, service_name_ar, service_name_en'),
    supabase.from('setups').select('id, setup_key, setup_name_ar, setup_name_en'),
  ]);
  for (const result of results) if (result.error) throw result.error;
  const [spaces, services, setups] = results;
  return {
    spaces: (spaces.data ?? []).map(
      (row): CatalogRow => ({
        id: row.id,
        key: row.space_key,
        label: row.space_name_ar,
        englishLabel: row.space_name_en,
      }),
    ),
    services: (services.data ?? []).map(
      (row): CatalogRow => ({
        id: row.id,
        key: row.service_key || row.id,
        label: row.service_name_ar,
        englishLabel: row.service_name_en,
      }),
    ),
    setups: (setups.data ?? []).map(
      (row): CatalogRow => ({
        id: row.id,
        key: row.setup_key,
        label: row.setup_name_ar,
        englishLabel: row.setup_name_en,
      }),
    ),
  };
}

// A display name is only a legacy fallback, never a fuzzy identity match.
function resolve(rows: CatalogRow[], reference?: string | null, service = false) {
  if (!reference) return null;
  const value = reference.trim();
  const exact = rows.find((row) => row.id === value);
  if (exact) return exact;
  const key = service ? normalizeServiceReference(value) : value;
  const keyed = rows.filter((row) => row.key === key);
  if (keyed.length === 1) return keyed[0];
  const names = rows.filter((row) => row.label === value || row.englishLabel === value);
  return names.length === 1 ? names[0] : null;
}

export async function resolveBookingCatalog(
  supabase: SupabaseClient,
  reference: BookingCatalogReference,
) {
  const catalogs = await fetchCatalogs(supabase);
  return {
    space: resolve(catalogs.spaces, reference.space),
    service: resolve(catalogs.services, reference.service, true),
    setup: resolve(catalogs.setups, reference.setup),
  };
}

export async function hydrateBookingCatalogRows<T extends CatalogBooking>(
  supabase: SupabaseClient,
  rows: T[],
): Promise<(T & BookingCatalogLabels)[]> {
  if (rows.length === 0) return [];
  const [catalogs, priceConfigs] = await Promise.all([
    fetchCatalogs(supabase),
    fetchAllPriceConfigs(supabase),
  ]);
  return rows.map((row) => {
    const space = resolve(catalogs.spaces, row.space_type_id ?? row.space_type);
    const service = resolve(catalogs.services, row.service_id ?? row.service_type, true);
    const setup = resolve(catalogs.setups, row.setup_id ?? row.setup_type);
    const names = {
      space_name: space?.label ?? row.space_name ?? null,
      service_name: service?.label ?? row.service_name ?? null,
      setup_name: setup?.label ?? row.setup_name ?? null,
    };
    return {
      ...row,
      ...names,
      requirements_snapshot: isBookingRequirementsSnapshot(row.requirements_snapshot)
        ? readBookingRequirementsSnapshot(row, {
            priceConfigs,
            spaceLabel: space?.label,
            serviceLabel: service?.label,
            setupLabel: getBookingSetupLabel(row.setup_type) ? undefined : setup?.label,
          })
        : row.requirements_snapshot,
    };
  });
}

export async function hydrateBookingCatalogRow<T extends CatalogBooking>(
  supabase: SupabaseClient,
  row: T,
): Promise<T & BookingCatalogLabels> {
  return (await hydrateBookingCatalogRows(supabase, [row]))[0];
}
