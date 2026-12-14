import { beforeEach, describe, expect, it } from 'vitest';
import { useApi } from '../test/api';
import { given } from '../test/given';

describe('the goal of the month', () => {
  const api = useApi({ database: true });

  beforeEach(async () => {
    await given.regions();
  });

  it('gives the goal and the revenue of the month so far', async () => {
    await given.goal('2026-12', 42_000_000);
    await given.goal('2026-11', 41_750_000);
    await given.sale({ soldAt: '2026-12-01T08:00:00Z', items: [{ unitCents: 1000 }] });
    await given.sale({ soldAt: '2026-12-15T17:00:00Z', items: [{ unitCents: 2000 }] });
    // 11:59 PM of November 30 in Portland, and a refund: neither counts.
    await given.sale({ soldAt: '2026-12-01T07:59:00Z', items: [{ unitCents: 4000 }] });
    await given.sale({ soldAt: '2026-12-02T18:00:00Z', status: 'refunded', items: [{ unitCents: 8000 }] });

    const { body } = await api.get('/api/goals/current');

    expect(body).toEqual({ month: '2026-12', goalCents: 42_000_000, revenueCents: 3000, dayOfMonth: 15, daysInMonth: 31 });
  });

  it('answers a goal of 0 for a month that has none', async () => {
    const { body } = await api.get('/api/goals/current');
    expect(body).toMatchObject({ month: '2026-12', goalCents: 0, revenueCents: 0 });
  });

  it('saves a new goal', async () => {
    await given.goal('2026-12', 42_000_000);

    const changed = await api.put('/api/goals/2026-12', { goalCents: 45_000_000 });
    const created = await api.put('/api/goals/2027-01', { goalCents: 40_000_000 });

    expect(changed.status).toBe(200);
    expect(changed.body).toEqual({ month: '2026-12', goalCents: 45_000_000 });
    expect(created.body).toEqual({ month: '2027-01', goalCents: 40_000_000 });
    expect((await api.get('/api/goals/current')).body.goalCents).toBe(45_000_000);
  });

  it('refuses a goal that is not a whole number of cents above zero', async () => {
    const message = { error: 'Check the highlighted fields', fields: { goalCents: 'Enter a whole number of cents above zero' } };
    for (const goalCents of [0, -500, 12.5, '4200000', null, 3_000_000_000]) {
      const answer = await api.put('/api/goals/2026-12', { goalCents });
      expect(answer.status).toBe(422);
      expect(answer.body).toEqual(message);
    }
    expect((await api.put('/api/goals/2026-12', {})).body).toEqual(message);
    expect((await api.put('/api/goals/december', { goalCents: 100 })).body).toEqual({
      error: 'Check the highlighted fields',
      fields: { month: 'Use a month like 2026-12' },
    });
  });

  it('answers a body that is not JSON with 400 and an error body', async () => {
    const answer = await api.put('/api/goals/2026-12', '{"goalCents": ').set('Content-Type', 'application/json');
    expect(answer.status).toBe(400);
    expect(answer.body).toEqual({ error: 'The body is not valid JSON' });
  });
});
