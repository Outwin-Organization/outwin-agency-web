import {
  buildBookingRequirementsSnapshotFromForm,
  buildBookingRequirementsSummary,
  readBookingRequirementsSnapshot,
} from '@/lib/booking/requirements-snapshot';
import { generateInvoiceItemsWithMetadataFromBooking } from '@/lib/utils/functions/generate-invoice-items';
import { formatSpaceDisplay } from '@/lib/studio-admin/invoice-item-display';
import type { BookingFormValues } from '@/lib/schemas/inputs/booking-form-inputs.schema';
import type { PriceConfig } from '@/lib/schemas/price-config.schema';

const packageConfig: PriceConfig = {
  id: '11111111-1111-4111-8111-111111111111',
  key: 'session_video_basic_hourly',
  name_ar: 'باقة المحتوى الجديدة',
  name_en: 'Content package',
  price: 9000,
  price_type: 'per_hour',
  unit_label_ar: 'ساعة',
  unit_label_en: 'hour',
  currency: 'EGP',
  is_active: true,
};
const addonConfig: PriceConfig = {
  ...packageConfig,
  id: '22222222-2222-4222-8222-222222222222',
  key: 'teleprompter_session',
  name_ar: 'ملقن النص المعدل',
  price: 700,
  price_type: 'per_session',
};
const form = {
  customer_type: 'client',
  space: 'main',
  service: 'video',
  setup: 'basic',
  session: 'reels-basic',
  session_price: 1500,
  duration: 2,
  custom_teleprompter: true,
} as BookingFormValues;

describe('canonical booking catalog names', () => {
  it('uses configured package/add-on names and preserves the exact space/service labels', () => {
    const snapshot = buildBookingRequirementsSnapshotFromForm(form, {
      priceConfigs: [packageConfig, addonConfig],
      spaceLabel: 'استوديو النور',
      serviceLabel: 'إنتاج المحتوى',
    });
    const summary = buildBookingRequirementsSummary(snapshot);
    expect(summary.lines).toEqual(expect.arrayContaining([
      expect.objectContaining({ key: 'space', value: 'استوديو النور' }),
      expect.objectContaining({ key: 'service', value: 'إنتاج المحتوى' }),
      expect.objectContaining({ key: 'session', value: packageConfig.name_ar }),
      expect.objectContaining({ key: 'addon:custom_teleprompter', label: addonConfig.name_ar }),
    ]));
    expect(snapshot.session.price_config_id).toBe(packageConfig.id);
    expect(snapshot.addons[0].price_config_id).toBe(addonConfig.id);
  });

  it('relabels a saved booking and draft invoice consistently while pinning the booked package price', () => {
    const saved = buildBookingRequirementsSnapshotFromForm(form, {
      priceConfigs: [{ ...packageConfig, name_ar: 'الاسم القديم' }, addonConfig],
    });
    const booking = {
      id: 'booking',
      requirements_snapshot: saved,
      space_name: 'مساحة إنتاج مخصصة',
      service_name: 'الخدمة المعدلة',
      setup_name: 'التجهيز المعدل',
    };
    const hydrated = readBookingRequirementsSnapshot(booking, {
      priceConfigs: [packageConfig, addonConfig],
    });
    const result = generateInvoiceItemsWithMetadataFromBooking(booking, [packageConfig, addonConfig]);
    expect(hydrated.session.label).toBe(packageConfig.name_ar);
    expect(hydrated.session.booked_unit_price).toBe(1500);
    expect(result.items[0]).toMatchObject({
      price_config_id: packageConfig.id,
      unit_price_at_time: 1500,
      total_price: 3000,
    });
    expect(result.items[0].description).toContain(packageConfig.name_ar);
    expect(result.items[0].description).toContain(booking.space_name);
    expect(result.items[0].description).toContain(booking.service_name);
    expect(result.items.find((item) => item.price_config_id === addonConfig.id)).toMatchObject({
      description: addonConfig.name_ar,
      total_price: 700,
    });
    expect(saved.session.label).toBe('الاسم القديم');
  });

  it('keeps disabled add-ons visible for review without using their old price', () => {
    const snapshot = buildBookingRequirementsSnapshotFromForm(form, { priceConfigs: [addonConfig] });
    const result = generateInvoiceItemsWithMetadataFromBooking({ id: 'b', requirements_snapshot: snapshot }, [
      { ...addonConfig, is_active: false },
    ]);
    expect(result.pricingReviewRequired).toBe(true);
    expect(result.items.find((item) => item.price_config_key === 'custom_teleprompter')).toMatchObject({
      description: addonConfig.name_ar,
      price_config_id: addonConfig.id,
      total_price: 0,
    });
  });

  it('translates legacy space keys without replacing editable display names', () => {
    expect(formatSpaceDisplay('main')).toBe('استوديو');
    expect(formatSpaceDisplay('cyclorama')).toBe('سيكلوراما');
    expect(formatSpaceDisplay('Studio B — Cyclorama')).toBe('Studio B — Cyclorama');
    expect(formatSpaceDisplay('الاستوديو الرئيسي')).toBe('الاستوديو الرئيسي');
  });

  it('keeps the base charge when a manual booking edit creates a context-only snapshot', () => {
    const snapshot = buildBookingRequirementsSnapshotFromForm({
      ...form, session: '', session_price: undefined, custom_teleprompter: false,
    });
    const result = generateInvoiceItemsWithMetadataFromBooking({
      id: 'manual', space_type: 'studio', setup_type: 'basic', hours_count: 2,
      requirements_snapshot: snapshot,
    }, [{ ...packageConfig, key: 'studio_basic_hourly', price: 850 }]);
    expect(result.items[0]).toMatchObject({ quantity: 2, unit_price_at_time: 850, total_price: 1700 });
  });

  it('preserves an explicitly booked zero price without substituting a base charge', () => {
    const snapshot = buildBookingRequirementsSnapshotFromForm({
      ...form, session_price: 0, custom_teleprompter: false,
    }, { priceConfigs: [packageConfig] });
    const result = generateInvoiceItemsWithMetadataFromBooking({ id: 'zero', requirements_snapshot: snapshot }, []);
    expect(result.items[0]).toMatchObject({ price_config_key: 'reels-basic', total_price: 0 });
  });
});
