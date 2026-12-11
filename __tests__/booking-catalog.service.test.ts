import type { SupabaseClient } from '@supabase/supabase-js';
import {
  hydrateBookingCatalogRows,
  resolveBookingCatalog,
} from '@/lib/supabase/services/booking/booking-catalog.service';
import { buildBookingRequirementsSnapshotFromBookingRecord } from '@/lib/booking/requirements-snapshot';

const spaceId = '10000000-0000-4000-8000-000000000001';
const serviceId = '10000000-0000-4000-8000-000000000002';
const setupId = '10000000-0000-4000-8000-000000000003';
const packageId = '10000000-0000-4000-8000-000000000004';
function client() {
  const data: Record<string, unknown[]> = {
    space_types: [
      { id: spaceId, space_key: 'studio', space_name_ar: 'مساحة معدلة', space_name_en: 'Studio' },
    ],
    services: [
      {
        id: serviceId,
        service_key: 'video',
        service_name_ar: 'خدمة معدلة',
        service_name_en: 'Video',
      },
    ],
    setups: [
      { id: setupId, setup_key: 'basic', setup_name_ar: 'تجهيز معدل', setup_name_en: 'Basic' },
    ],
    price_config: [
      {
        id: packageId,
        key: 'session_video_basic_hourly',
        name_ar: 'باقة معدلة',
        price: 2500,
        is_active: true,
      },
    ],
  };
  const from = jest.fn((table: string) => ({
    select: jest.fn(() => ({
      then: (resolve: (result: { data: unknown[]; error: null }) => void) =>
        resolve({ data: data[table], error: null }),
      eq: jest.fn(() => Promise.resolve({ data: data[table], error: null })),
    })),
  }));
  return { data, from, supabase: { from } as unknown as SupabaseClient };
}

describe('booking catalog identity', () => {
  it('resolves stable IDs/keys and service aliases independently of editable names', async () => {
    const { supabase } = client();
    const catalogs = await resolveBookingCatalog(supabase, {
      space: spaceId,
      service: 'reels',
      setup: 'basic',
    });
    expect(catalogs.space).toMatchObject({ id: spaceId, label: 'مساحة معدلة' });
    expect(catalogs.service).toMatchObject({ id: serviceId, key: 'video', label: 'خدمة معدلة' });
    expect(catalogs.setup).toMatchObject({ id: setupId, label: 'تجهيز معدل' });
  });

  it('does not guess identity from an ambiguous legacy name', async () => {
    const { supabase, data } = client();
    data.space_types.push({ id: setupId, space_key: 'second', space_name_ar: 'مساحة معدلة' });
    const catalogs = await resolveBookingCatalog(supabase, {
      space: 'مساحة معدلة',
      service: 'unmatched',
    });
    expect(catalogs.space).toBeNull();
    expect(catalogs.service).toBeNull();
  });

  it('hydrates current names in one batch while preserving booked prices and saved requirements', async () => {
    const { supabase, from } = client();
    const snapshot = buildBookingRequirementsSnapshotFromBookingRecord({
      space_type: 'studio',
      service_type: 'video',
      setup_type: 'basic',
      session_key: 'reels-basic',
      session_price: 1200,
    });
    const booking = {
      id: 'booking',
      space_type: 'stale legacy name',
      service_type: 'stale service name',
      setup_type: 'stale setup name',
      space_type_id: spaceId,
      service_id: serviceId,
      setup_id: setupId,
      session_price: 1200,
      requirements_snapshot: snapshot,
    };
    const [first, second] = await hydrateBookingCatalogRows(supabase, [
      booking,
      { ...booking, id: 'second' },
    ]);
    expect(first.space_name).toBe('مساحة معدلة');
    expect(first.service_name).toBe('خدمة معدلة');
    expect(second.setup_name).toBe('تجهيز معدل');
    expect(first.requirements_snapshot).toMatchObject({
      session: { label: 'باقة معدلة', booked_unit_price: 1200 },
      space: { label: 'مساحة معدلة' },
      service: { label: 'خدمة معدلة' },
    });
    expect(first.session_price).toBe(1200);
    expect(snapshot.session.label).not.toBe('باقة معدلة');
    expect(from).toHaveBeenCalledTimes(4);
  });

  it('keeps legacy bookings on their legacy invoice pricing path', async () => {
    const { supabase } = client();
    const [booking] = await hydrateBookingCatalogRows(supabase, [
      {
        space_type: spaceId,
        service_type: 'video',
        setup_type: 'basic',
        requirements_snapshot: null,
      },
    ]);
    expect(booking.space_name).toBe('مساحة معدلة');
    expect(booking.requirements_snapshot).toBeNull();
  });
});
