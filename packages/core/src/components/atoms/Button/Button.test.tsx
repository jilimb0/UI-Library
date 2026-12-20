import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('renders with children', () => {
    render(<Button>Click me</Button>);
    expect(
      screen.getByRole('button', { name: 'Click me' })
    ).toBeInTheDocument();
  });

  it('handles click events', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Click</Button>);

    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('attaches data-ucl-action only when analyticsId is provided', () => {
    const { rerender } = render(<Button>Plain</Button>);
    expect(screen.getByRole('button')).not.toHaveAttribute('data-ucl-action');

    rerender(<Button analyticsId="checkout.submit">Submit</Button>);
    expect(screen.getByRole('button')).toHaveAttribute(
      'data-ucl-action',
      'checkout.submit'
    );
  });
});
