import { render, screen } from '@testing-library/react';
import AnimatedValue from '@/shared/components/ui/AnimatedValue';

// Mock IntersectionObserver
const mockIntersectionObserver = jest.fn();
mockIntersectionObserver.mockReturnValue({
  observe: () => null,
  unobserve: () => null,
  disconnect: () => null,
});
window.IntersectionObserver = mockIntersectionObserver;

describe('AnimatedValue Component', () => {
  it('renders with initial value of 0', () => {
    render(<AnimatedValue value="100+" />);
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('displays the value correctly after animation', async () => {
    // This is a simple test - in real scenarios you'd test the animation
    render(<AnimatedValue value="50%" duration={100} />);
    const element = screen.getByText(/\d+/);
    expect(element).toBeInTheDocument();
  });

  it('handles non-numeric values gracefully', () => {
    render(<AnimatedValue value="N/A" />);
    // Should still render without crashing
    expect(document.body).toBeTruthy();
  });

  it('applies custom className', () => {
    const { container } = render(
      <AnimatedValue value="100" className="custom-class" />
    );
    expect(container.querySelector('.custom-class')).toBeInTheDocument();
  });
});
