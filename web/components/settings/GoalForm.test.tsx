import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { reply } from '../../test/mock-api';
import { renderWithApi } from '../../test/render';
import { GoalForm } from './GoalForm';

const field = () => screen.getByRole('textbox', { name: 'Revenue goal' });

describe('GoalForm', () => {
  it('opens with the goal of the month, masked', () => {
    renderWithApi(<GoalForm month="2026-12" goalCents={42_000_000} />);

    expect(screen.getByText('December 2026')).toBeInTheDocument();
    expect(field()).toHaveValue('$420,000.00');
  });

  it('masks the amount as it is typed', async () => {
    renderWithApi(<GoalForm month="2026-12" goalCents={0} />);

    await userEvent.clear(field());
    await userEvent.type(field(), '12345');
    expect(field()).toHaveValue('$123.45');
    await userEvent.type(field(), '{Backspace}');
    expect(field()).toHaveValue('$12.34');
  });

  it('saves the goal in cents and says so', async () => {
    const { api } = renderWithApi(<GoalForm month="2026-12" goalCents={42_000_000} />, {
      '/api/goals/2026-12': (_url: URL, request: { body: { goalCents: number } }) => ({ month: '2026-12', goalCents: request.body.goalCents }),
    });

    await userEvent.clear(field());
    await userEvent.type(field(), '45000000');
    await userEvent.click(screen.getByRole('button', { name: 'Save goal' }));

    expect(await screen.findByText('Goal saved')).toBeInTheDocument();
    expect(api.requests.at(-1)).toMatchObject({ method: 'PUT', body: { goalCents: 45_000_000 } });
    expect(field()).toHaveValue('$450,000.00');
  });

  it('shows the server\'s refusal under the field', async () => {
    renderWithApi(<GoalForm month="2026-12" goalCents={42_000_000} />, {
      '/api/goals/2026-12': reply(422, { error: 'Check the highlighted fields', fields: { goalCents: 'Enter a whole number of cents above zero' } }),
    });

    await userEvent.clear(field());
    await userEvent.click(screen.getByRole('button', { name: 'Save goal' }));

    expect(await screen.findByText('Enter a whole number of cents above zero')).toBeInTheDocument();
    expect(field()).toHaveAttribute('aria-invalid', 'true');
    expect(field()).toHaveAccessibleDescription(/Enter a whole number of cents above zero/);
    expect(screen.queryByText('Goal saved')).not.toBeInTheDocument();
  });

  it('disables Save while saving', async () => {
    let answer: (value: unknown) => void = () => undefined;
    renderWithApi(<GoalForm month="2026-12" goalCents={42_000_000} />, {
      '/api/goals/2026-12': () =>
        new Promise((resolve) => {
          answer = resolve;
        }),
    });

    await userEvent.click(screen.getByRole('button', { name: 'Save goal' }));

    expect(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled();
    answer({ month: '2026-12', goalCents: 42_000_000 });
    await waitFor(() => expect(screen.getByRole('button', { name: 'Save goal' })).toBeEnabled());
  });
});
