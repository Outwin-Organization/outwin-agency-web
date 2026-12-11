import { render, screen, within } from '@testing-library/react';
import { Step10Confirm } from '@/features/booking/public/components/booking/Step10Confirm';
import { INITIAL_FORM } from '@/features/booking/public/data/booking-data';

jest.mock('@/features/studio-admin/hooks/use-space', () => ({
  __esModule: true,
  default: () => ({ spaces: [{ id: 'space-1', space_key: 'cyclorama', space_name_ar: 'سايكلوراما' }] }),
}));

jest.mock('@/features/studio-admin/hooks/useSetups', () => ({
  __esModule: true,
  default: () => ({ setups: [] }),
}));

jest.mock('@/features/studio-admin/hooks/use-service', () => ({
  __esModule: true,
  default: () => ({ services: [{ id: 'service-1', service_key: 'video', service_name_ar: 'خدمة الفيديو' }] }),
}));

jest.mock('@/features/studio-admin/hooks/usePriceConfigs', () => ({
  __esModule: true,
  default: () => ({ priceConfigs: [
    { key: 'teleprompter_session', name_ar: 'ملقن باسم محدث', price: 100, is_active: true },
    { key: 'rgb_lighting', name_ar: 'إضاءة باسم محدث', price: 100, is_active: true },
    { key: 'session_video_basic_hourly', name_ar: 'باقة باسم محدث', price: 1500, is_active: true },
  ] }),
}));

function renderSummary(overrides = {}) {
  render(
    <Step10Confirm
      form={{
        ...INITIAL_FORM,
        customer_type: 'photographer',
        space: 'space-1',
        photographer_rental_type: 'space_and_equipment',
        ...overrides,
      }}
      setField={jest.fn()}
      errors={{}}
    />,
  );
}

describe('booking confirmation summary', () => {
  it('shows rental requirements without package or setup fields for photographers', () => {
    renderSummary();

    expect(screen.getByText('مساحة + معدات الاستوديو')).toBeInTheDocument();
    expect(screen.queryByText('الباقة')).not.toBeInTheDocument();
    expect(screen.queryByText('تفاصيل الباقة')).not.toBeInTheDocument();
    expect(screen.queryByText('السيت أب')).not.toBeInTheDocument();
    expect(screen.getByText('بدون معدات إضافية')).toBeInTheDocument();
  });

  it('renders selected equipment labels in the additional equipment row', () => {
    renderSummary({ photographer_equipments: ['teleprompter', 'rgb_lighting'] });

    const row = screen.getByText('المعدات الإضافية').parentElement;
    expect(within(row).getByText('ملقن باسم محدث, إضاءة باسم محدث')).toBeInTheDocument();
    expect(screen.queryByText('بدون معدات إضافية')).not.toBeInTheDocument();
  });

  it('omits the equipment row for space-only rentals', () => {
    renderSummary({ photographer_rental_type: 'space_only' });

    expect(screen.getByText('مساحة فقط')).toBeInTheDocument();
    expect(screen.queryByText('المعدات الإضافية')).not.toBeInTheDocument();
  });

  it('preserves selected package details and setup for studio clients', () => {
    renderSummary({ customer_type: 'client', service: 'video', session: 'reels-basic', setup: 'A1' });

    expect(screen.getByText('الباقة')).toBeInTheDocument();
    expect(screen.getByText('باقة باسم محدث')).toBeInTheDocument();
    expect(screen.getByText('تفاصيل الباقة')).toBeInTheDocument();
    expect(screen.getByText(/1 كاميرا \+ Prime Lens/)).toBeInTheDocument();
    expect(screen.getByText('السيت أب')).toBeInTheDocument();
    expect(screen.getByText('A1')).toBeInTheDocument();
    expect(screen.queryByText('نوع الإيجار')).not.toBeInTheDocument();
  });

  it('shows outdoor location requirements without studio package or setup fields', () => {
    renderSummary({ customer_type: 'client', space: 'outdoor', location_address: 'دمياط' });

    expect(screen.getByText('دمياط')).toBeInTheDocument();
    expect(screen.queryByText('الباقة')).not.toBeInTheDocument();
    expect(screen.queryByText('تفاصيل الباقة')).not.toBeInTheDocument();
    expect(screen.queryByText('السيت أب')).not.toBeInTheDocument();
  });
});
