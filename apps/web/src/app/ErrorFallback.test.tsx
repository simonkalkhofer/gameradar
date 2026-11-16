import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AppErrorBoundary } from './AppErrorBoundary';
import { ErrorFallback } from './ErrorFallback';

function Boom(): never {
  throw new Error('kaputt');
}

describe('error handling', () => {
  it('shows a German message and a reload button', () => {
    const onReload = vi.fn();
    render(<ErrorFallback onReload={onReload} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Hier ist etwas schiefgelaufen');
    fireEvent.click(screen.getByRole('button', { name: 'Neu laden' }));
    expect(onReload).toHaveBeenCalledOnce();
  });

  it('catches render errors in the boundary', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    render(
      <AppErrorBoundary>
        <Boom />
      </AppErrorBoundary>,
    );
    expect(screen.getByRole('button', { name: 'Neu laden' })).toBeInTheDocument();
    spy.mockRestore();
  });
});
