import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type ReactNode, useState } from 'react';
import { describe, expect, it } from 'vitest';

/** A component with state, as a client component has: the test proves jsdom, React and jest-dom work. */
function Dismissible({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(true);
  if (!open) {
    return null;
  }
  return (
    <div role="status">
      {children}
      <button type="button" aria-label="Dismiss the notice" onClick={() => setOpen(false)}>
        ×
      </button>
    </div>
  );
}

describe('the tests of the site', () => {
  it('draws a client component and follows a click', async () => {
    render(<Dismissible>Quarter close on Friday.</Dismissible>);
    expect(screen.getByRole('status')).toHaveTextContent('Quarter close on Friday.');
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss the notice' }));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
