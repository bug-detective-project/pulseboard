import { vi, beforeEach, describe, expect, it } from 'vitest';
import { useApi } from '../test/api';
import { given } from '../test/given';

describe('GET /api/overview', () => {
  const api = useApi({ database: true });

  beforeEach(async () => {
    await given.regions();
  });

  it('sums the paid sales of the period and leaves the refunded ones out', async () => {
    await given.sale({ soldAt: '2026-12-15T17:00:00Z', items: [{ quantity: 2, unitCents: 5000 }] });
    await given.sale({ soldAt: '2026-12-10T20:00:00Z', items: [{ quantity: 1, unitCents: 2550 }] });
    await given.sale({ soldAt: '2026-12-11T20:00:00Z', status: 'refunded', items: [{ quantity: 1, unitCents: 99_900 }] });

    const answer = await api.get('/api/overview?days=30');

    expect(answer.status).toBe(200);
    expect(answer.body).toMatchObject({ from: '2026-11-16', to: '2026-12-15', revenueCents: 12_550, sales: 2, averageCents: 6275 });
  });

  it('compares with the period before', async () => {
    await given.sale({ soldAt: '2026-12-01T20:00:00Z', items: [{ unitCents: 3000 }] });
    await given.sale({ soldAt: '2026-11-10T20:00:00Z', items: [{ unitCents: 1000 }] });
    await given.sale({ soldAt: '2026-11-12T20:00:00Z', items: [{ unitCents: 2001 }] });
    // Before the period before: counted nowhere.
    await given.sale({ soldAt: '2026-10-16T20:00:00Z', items: [{ unitCents: 7000 }] });

    const { body } = await api.get('/api/overview?days=30');

    expect(body.previous).toEqual({ revenueCents: 3001, sales: 2, averageCents: 1501 });
  });

  it('gives only the days that had a paid sale', async () => {
    await given.sale({ soldAt: '2026-12-01T18:00:00Z', items: [{ unitCents: 1000 }] });
    await given.sale({ soldAt: '2026-12-01T22:00:00Z', items: [{ unitCents: 2000 }] });
    await given.sale({ soldAt: '2026-12-03T18:00:00Z', items: [{ unitCents: 500 }] });
    await given.sale({ soldAt: '2026-12-05T18:00:00Z', status: 'refunded', items: [{ unitCents: 800 }] });

    const { body } = await api.get('/api/overview?days=30');

    expect(body.byDay).toEqual([
      { day: '2026-12-01', revenueCents: 3000, sales: 2 },
      { day: '2026-12-03', revenueCents: 500, sales: 1 },
    ]);
  });

  it('counts a sale at 11:30 PM of Portland on that day', async () => {
    // 11:30 PM of November 30 in Portland is already December 1 in UTC.
    await given.sale({ soldAt: '2026-12-01T07:30:00Z', items: [{ unitCents: 1000 }] });
    // The last minute before the 7 days start, and their first minute.
    await given.sale({ soldAt: '2026-12-09T07:59:00Z', items: [{ unitCents: 2000 }] });
    await given.sale({ soldAt: '2026-12-09T08:00:00Z', items: [{ unitCents: 4000 }] });

    const month = await api.get('/api/overview?days=30');
    const week = await api.get('/api/overview?days=7');

    expect(month.body.byDay[0]).toEqual({ day: '2026-11-30', revenueCents: 1000, sales: 1 });
    expect(week.body).toMatchObject({ from: '2026-12-09', revenueCents: 4000, sales: 1 });
  });

  it('answers zeros and an empty list for a period with no sale, with an average of 0', async () => {
    const { body } = await api.get('/api/overview?days=7');

    expect(body).toMatchObject({
      revenueCents: 0,
      sales: 0,
      averageCents: 0,
      previous: { revenueCents: 0, sales: 0, averageCents: 0 },
      byDay: [],
      topSellers: [],
      latest: [],
    });
    expect(body.byRegion.map((region: { revenueCents: number }) => region.revenueCents)).toEqual([0, 0, 0, 0]);
  });

  it('filters by region', async () => {
    const west = await given.seller({ name: 'Marisol Vega', regionId: 1 });
    const mountain = await given.seller({ name: 'José Ramírez', regionId: 2 });
    await given.sale({ soldAt: '2026-12-14T18:00:00Z', sellerId: west.id, items: [{ unitCents: 9000 }] });
    await given.sale({ soldAt: '2026-12-14T19:00:00Z', sellerId: mountain.id, items: [{ unitCents: 1500 }] });

    const { body } = await api.get('/api/overview?days=30&regionId=2');

    expect(body).toMatchObject({ revenueCents: 1500, sales: 1 });
    expect(body.topSellers.map((seller: { name: string }) => seller.name)).toEqual(['José Ramírez']);
    expect(body.byRegion).toEqual([{ regionId: 2, name: 'Mountain', revenueCents: 1500 }]);
    expect(body.latest.map((sale: { seller: string }) => sale.seller)).toEqual(['José Ramírez']);
  });

  it('ranks four sellers and lists five latest sales', async () => {
    const sellers = [];
    for (const [name, regionId] of [['Marisol Vega', 1], ['Zoë Lindqvist', 3], ['José Ramírez', 2], ['Renée Dubois', 4], ['Tobias Engel', 1]] as const) {
      sellers.push(await given.seller({ name, regionId }));
    }
    const cents = [5000, 4000, 3000, 2000, 1000];
    for (const [index, seller] of sellers.entries()) {
      await given.sale({ soldAt: `2026-12-${String(10 + index).padStart(2, '0')}T18:00:00Z`, sellerId: seller.id, items: [{ unitCents: cents[index] }] });
    }
    const cafe = await given.customer({ company: 'Café Añejo Roasters', ownerId: sellers[2].id });
    const latest = await given.sale({
      soldAt: '2026-12-15T17:42:00Z',
      customerId: cafe.id,
      items: [{ quantity: 2, unitCents: 1250 }, { quantity: 1, unitCents: 500 }],
    });

    const { body } = await api.get('/api/overview?days=30');

    expect(body.topSellers.map((seller: { name: string; revenueCents: number }) => [seller.name, seller.revenueCents])).toEqual([
      ['José Ramírez', 6000],
      ['Marisol Vega', 5000],
      ['Zoë Lindqvist', 4000],
      ['Renée Dubois', 2000],
    ]);
    expect(body.topSellers[0]).toEqual({ sellerId: sellers[2].id, name: 'José Ramírez', region: 'Mountain', sales: 2, revenueCents: 6000 });
    expect(body.latest).toHaveLength(5);
    expect(body.latest[0]).toEqual({
      id: latest.id,
      number: latest.number,
      customer: 'Café Añejo Roasters',
      seller: 'José Ramírez',
      items: 3,
      soldAt: '2026-12-15T17:42:00.000Z',
      totalCents: 3000,
    });
    expect(body.latest.map((sale: { totalCents: number }) => sale.totalCents)).toEqual([3000, 1000, 2000, 3000, 4000]);
  });

  it('carries the quarter close notice on December 15 and none on November 2', async () => {
    const december = await api.get('/api/overview?days=30');
    vi.stubEnv('PULSEBOARD_TODAY', '2026-11-02');
    const november = await api.get('/api/overview?days=30');

    expect(december.body.notice).toEqual({ title: 'Quarter close on Friday.', text: 'Orders booked after Dec 18 count toward the first quarter.' });
    expect(november.body.notice).toBeNull();
  });

  it('refuses a number of days it does not know', async () => {
    const answer = await api.get('/api/overview?days=14');
    expect(answer.status).toBe(400);
    expect(answer.body).toEqual({ error: 'The period is 7, 30 or 90 days' });
  });
});
