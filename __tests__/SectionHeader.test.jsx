import { render, screen } from '@testing-library/react';
import SectionHeader from '@/shared/components/SectionHeader';

describe('SectionHeader Component', () => {
  it('renders the title correctly', () => {
    render(<SectionHeader title="OUR SERVICES" />);
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('OUR SERVICES');
  });

  it('applies custom className', () => {
    const { container } = render(
      <SectionHeader title="Test" className="custom-class" />
    );
    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('does not render unexpected extra nodes when only title provided', () => {
    const { container } = render(<SectionHeader title="Test" />);
    const children = container.firstChild?.children;
    expect(children?.length).toBe(1);
  });
});
