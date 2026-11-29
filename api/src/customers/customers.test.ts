import { beforeEach, describe, expect, it } from 'vitest';
import { useApi } from '../test/api';
import { given } from '../test/given';

interface Row {
  company: string;
  contact: string;
}

describe('GET /api/customers', () => {
  const api = useApi({ database: true });

  beforeEach(async () => {
    await given.regions();
  });

  async function companies(query: string): Promise<string[]> {
    const { body } = await api.get(`/api/customers?${query}`);
    return body.customers.map((customer: Row) => customer.company);
  }

  it('finds José Álvarez typing jose, and Café Añejo typing anejo', async () => {
    await given.customer({ company: 'Café Añejo Roasters', contact: 'José Álvarez', city: 'Santa Fe', state: 'NM' });
    await given.customer({ company: 'Harper Logistics', contact: 'Andre Coleman', city: 'Pittsburgh', state: 'PA' });

    expect(await companies('q=jose')).toEqual(['Café Añejo Roasters']);
    expect(await companies('q=anejo')).toEqual(['Café Añejo Roasters']);
    expect(await companies('q=PITTSBURGH')).toEqual(['Harper Logistics']);
  });

  it('finds Jose and José typing José', async () => {
    await given.customer({ company: 'Blue Mesa Brewing', contact: 'Jose Martinez' });
    await given.customer({ company: 'Café Añejo Roasters', contact: 'José Álvarez' });
    await given.customer({ company: 'Harper Logistics', contact: 'Andre Coleman' });

    expect(await companies('q=Jos%C3%A9')).toEqual(['Blue Mesa Brewing', 'Café Añejo Roasters']);
  });

  it('treats %, _ and \' as text', async () => {
    await given.customer({ company: '100% Juice Bar' });
    await given.customer({ company: 'Under_score Labs' });
    await given.customer({ company: 'O\'Brien Dental' });
    await given.customer({ company: 'Plain Supply' });

    expect(await companies('q=%25')).toEqual(['100% Juice Bar']);
    expect(await companies('q=_')).toEqual(['Under_score Labs']);
    expect(await companies('q=o\'brien')).toEqual(['O\'Brien Dental']);
  });

  it('needs every word to match', async () => {
    await given.customer({ company: 'Peña & Sons Dental', city: 'Tucson', state: 'AZ' });
    await given.customer({ company: 'Harbor Dental', city: 'Boston', state: 'MA' });
    await given.customer({ company: 'Tucson Print Shop', city: 'Tucson', state: 'AZ' });

    expect(await companies('q=dental%20tucson')).toEqual(['Peña & Sons Dental']);
    expect(await companies('q=%20%20pena%20%20')).toEqual(['Peña & Sons Dental']);
  });

  it('counts sales and revenue of the last 12 months', async () => {
    const cafe = await given.customer({ company: 'Café Añejo Roasters' });
    await given.sale({ soldAt: '2026-12-01T18:00:00Z', customerId: cafe.id, items: [{ unitCents: 10_000 }] });
    await given.sale({ soldAt: '2025-12-16T18:00:00Z', customerId: cafe.id, items: [{ unitCents: 5000 }] });
    await given.sale({ soldAt: '2025-12-15T18:00:00Z', customerId: cafe.id, items: [{ unitCents: 7000 }] });
    await given.sale({ soldAt: '2026-12-10T18:00:00Z', customerId: cafe.id, status: 'refunded', items: [{ unitCents: 9000 }] });
    await given.customer({ company: 'Harper Logistics' });

    const { body } = await api.get('/api/customers');

    expect(body.customers).toEqual([
      expect.objectContaining({ company: 'Café Añejo Roasters', sales12m: 2, revenue12mCents: 15_000, lastPurchase: '2026-12-01' }),
      expect.objectContaining({ company: 'Harper Logistics', sales12m: 0, revenue12mCents: 0, lastPurchase: null }),
    ]);
  });

  it('filters by account owner and by region', async () => {
    const marisol = await given.seller({ name: 'Marisol Vega', regionId: 1 });
    const kenji = await given.seller({ name: 'Kenji Watanabe', regionId: 2 });
    await given.customer({ company: 'Noël Design Studio', ownerId: marisol.id });
    await given.customer({ company: 'Josefina\'s Bakery Supply', ownerId: kenji.id });

    const { body } = await api.get(`/api/customers?ownerId=${marisol.id}`);

    expect(body.customers).toEqual([
      {
        id: expect.any(Number),
        company: 'Noël Design Studio',
        contact: expect.any(String),
        city: 'Portland',
        state: 'OR',
        owner: { id: marisol.id, name: 'Marisol Vega' },
        sales12m: 0,
        lastPurchase: null,
        revenue12mCents: 0,
      },
    ]);
    expect(await companies('regionId=2')).toEqual(['Josefina\'s Bakery Supply']);
  });

  it('pages 25 at a time by name', async () => {
    const owner = await given.seller();
    for (let index = 30; index > 0; index -= 1) {
      await given.customer({ company: `Customer ${String(index).padStart(2, '0')}`, ownerId: owner.id });
    }

    const first = await api.get('/api/customers');
    const second = await api.get('/api/customers?page=2');
    const recent = await api.get('/api/customers?sort=name&dir=desc');

    expect(first.body).toMatchObject({ total: 30, page: 1, pageSize: 25 });
    expect(first.body.customers).toHaveLength(25);
    expect(first.body.customers[0].company).toBe('Customer 01');
    expect(second.body.customers.map((customer: Row) => customer.company)).toEqual(['Customer 26', 'Customer 27', 'Customer 28', 'Customer 29', 'Customer 30']);
    expect(recent.body.customers[0].company).toBe('Customer 30');
  });

  it('sorts by last purchase, the most recent first and the ones that never bought last', async () => {
    const early = await given.customer({ company: 'Early Bird Cafe' });
    const late = await given.customer({ company: 'Late Night Diner' });
    await given.customer({ company: 'Never Bought Inc' });
    await given.sale({ soldAt: '2026-11-01T18:00:00Z', customerId: early.id });
    await given.sale({ soldAt: '2026-12-14T18:00:00Z', customerId: late.id });

    expect(await companies('sort=lastPurchase')).toEqual(['Late Night Diner', 'Early Bird Cafe', 'Never Bought Inc']);
  });
});
