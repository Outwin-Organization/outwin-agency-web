import { fireEvent, render, screen } from '@testing-library/react';
import { Step4CustomSetup } from '@/features/booking/public/components/booking/Step4CustomSetup';
import { Step9Addons } from '@/features/booking/public/components/booking/Step9Addons';
import StepPhotographer1 from '@/features/booking/public/components/booking/StepPhotographer1';
import StepPhotographer2 from '@/features/booking/public/components/booking/StepPhotographer2';
import { Step10Confirm } from '@/features/booking/public/components/booking/Step10Confirm';
import { usePriceConfigs } from '@/features/studio-admin/hooks/use-price-configs';
import type { PriceConfig } from '@/lib/schemas/price-config.schema';

jest.mock('@/features/studio-admin/hooks/use-price-configs', () => ({ usePriceConfigs: jest.fn() }));
jest.mock('@/features/studio-admin/hooks/usePriceConfigs', () => ({
  __esModule: true,
  default: () => jest.requireMock('@/features/studio-admin/hooks/use-price-configs').usePriceConfigs(),
}));
jest.mock('@/features/studio-admin/hooks/use-space', () => ({
  __esModule: true,
  default: () => ({ spaces: [{ id: 'space-1', space_key: 'studio', space_name_ar: 'مساحة' }] }),
}));
jest.mock('@/features/studio-admin/hooks/use-service', () => ({
  __esModule: true,
  default: () => ({ services: [{ id: 'service-1', service_key: 'photo', service_name_ar: 'خدمة' }] }),
}));
jest.mock('@/features/studio-admin/hooks/useSetups', () => ({
  __esModule: true, default: () => ({ setups: [] }),
}));
jest.mock('@/lib/utils/functions/booking-price-calculator', () => ({ calculateBookingPrice: () => 0 }));

const configs: PriceConfig[] = [
  ['teleprompter_session', 'اسم الملقن المحدث'],
  ['editing_reel_basic', 'اسم المونتاج المحدث'],
  ['studio_space_and_equipment_hourly', 'اسم الإيجار المحدث'],
].map(([key, name_ar]) => ({
  key, name_ar, name_en: key, price: 100, price_type: 'per_session',
  unit_label_ar: 'جلسة', unit_label_en: 'session', currency: 'EGP', is_active: true,
}));

const form = {
  customer_type: 'client', customer_name: '', customer_phone: '', customer_email: '',
  space: 'space-1', space_key: 'studio', service: 'photo', setup: '', session: '',
  custom_notes: '', custom_cameras: '1', custom_teleprompter: true,
  custom_podcast_mic: false, custom_extra_lighting: false, custom_gimbal: false,
  custom_decoration: false, needs_editing: 'yes', editing_type: 'reels',
  photographer_rental_type: 'space_and_equipment', photographer_equipments: ['teleprompter'],
  duration: 1, attendees: 1, confirmation_method: 'phone',
};

describe('public booking editable price labels', () => {
  beforeEach(() => {
    jest.mocked(usePriceConfigs).mockReturnValue({
      priceConfigs: configs, isLoading: false,
    } as ReturnType<typeof usePriceConfigs>);
  });

  it('moves teleprompter from custom setup details to general add-ons', () => {
    const setCustomSetupField = jest.fn();
    const { unmount } = render(<Step4CustomSetup form={form} setField={setCustomSetupField} />);
    expect(screen.queryByText('اسم الملقن المحدث')).not.toBeInTheDocument();
    unmount();

    const setAddonField = jest.fn();
    render(<Step9Addons form={form} setField={setAddonField} errors={{}} />);
    fireEvent.click(screen.getByText('اسم الملقن المحدث'));
    expect(setCustomSetupField).not.toHaveBeenCalled();
    expect(setAddonField).toHaveBeenCalledWith('custom_teleprompter', false);
  });

  it('shows a renamed custom add-on while retaining its stable selected field', () => {
    const setField = jest.fn();
    render(<Step4CustomSetup form={form} setField={setField} />);
    fireEvent.click(screen.getByText('ميكروفون إضافي (Podcast Mic)'));
    expect(setField).toHaveBeenCalledWith('custom_teleprompter', false);
  });

  it('shows a renamed editing choice while retaining its stable option value', () => {
    const setField = jest.fn();
    render(<Step9Addons form={form} setField={setField} errors={{}} />);
    fireEvent.click(screen.getByRole('button', { name: /اسم المونتاج المحدث/ }));
    expect(setField).toHaveBeenCalledWith('editing_type', 'reels');
  });

  it('shows the current rental package name', () => {
    render(<StepPhotographer1 form={form} setField={jest.fn()} errors={{}} />);
    expect(screen.getByText('اسم الإيجار المحدث')).toBeInTheDocument();
  });

  it('shows a renamed photographer equipment choice while retaining its stable ID', () => {
    const setField = jest.fn();
    render(<StepPhotographer2 form={form} setField={setField} />);
    fireEvent.click(screen.getByText('اسم الملقن المحدث'));
    expect(setField).toHaveBeenCalledWith('photographer_equipments', []);
  });

  it('uses the same current add-on and editing names in client confirmation', () => {
    render(<Step10Confirm form={form} setField={jest.fn()} errors={{}} />);
    expect(screen.getByText('اسم الملقن المحدث')).toBeInTheDocument();
    expect(screen.getByText('اسم المونتاج المحدث')).toBeInTheDocument();
  });

  it('uses the same current rental and equipment names in photographer confirmation', () => {
    render(<Step10Confirm form={{ ...form, customer_type: 'photographer' }} setField={jest.fn()} errors={{}} />);
    expect(screen.getByText('اسم الإيجار المحدث')).toBeInTheDocument();
    expect(screen.getByText('اسم الملقن المحدث')).toBeInTheDocument();
  });
});
