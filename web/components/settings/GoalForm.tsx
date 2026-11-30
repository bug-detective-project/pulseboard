'use client';

import { type FormEvent, useState } from 'react';
import { apiPut } from '../../lib/api/client';
import { ApiError } from '../../lib/api/errors';
import { formatMoney } from '../../lib/format/money';
import { monthLabel } from '../../lib/months';
import { Button } from '../ui/Button';

/** The most digits the field takes: $999,999,999.99. */
const MAX_DIGITS = 11;

/** The cents a masked amount holds: the digits fill from the cents ("$123.4" is 1234). */
function centsOf(text: string): number {
  const digits = text.replace(/\D/g, '').slice(0, MAX_DIGITS);
  return digits === '' ? 0 : Number(digits);
}

/** The goal of the month: a money field that fills from the cents, saved through the API. */
export function GoalForm({ month, goalCents }: { month: string; goalCents: number }) {
  const [cents, setCents] = useState(goalCents);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string>();

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(undefined);
    try {
      const answer = await apiPut<{ month: string; goalCents: number }>(`/goals/${month}`, { goalCents: cents });
      setCents(answer.goalCents);
      setSaved(true);
    } catch (failure) {
      setError(failure instanceof ApiError ? (failure.fields?.goalCents ?? failure.message) : 'The goal could not be saved.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="grid gap-3.5 px-3.5 py-4">
      <p className="grid gap-1">
        <span className="label">Month</span>
        <span className="font-semibold">{monthLabel(month)}</span>
      </p>
      <div className="grid gap-1.5">
        <label htmlFor="goal-amount" className="label">
          Revenue goal
        </label>
        <input
          id="goal-amount"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="$0.00"
          value={cents > 0 ? formatMoney(cents) : ''}
          onChange={(event) => {
            setCents(centsOf(event.target.value));
            setSaved(false);
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'goal-hint goal-error' : 'goal-hint'}
          className="h-9 w-full rounded-panel border border-border-strong bg-surface px-2.5 text-[13px] tabular-nums aria-[invalid=true]:border-danger"
        />
        <p id="goal-hint" className="text-xs text-muted">
          The Overview shows how far the month is from it.
        </p>
        {error && (
          <p id="goal-error" className="text-xs text-danger">
            {error}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save goal'}
        </Button>
        {saved && (
          <span role="status" className="text-xs text-ok">
            Goal saved
          </span>
        )}
      </div>
    </form>
  );
}
