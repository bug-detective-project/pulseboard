import { beforeEach, describe, expect, it } from 'vitest';
import { useApi } from '../test/api';
import { given } from '../test/given';

describe('GET /api/customers, searching whatever the accents', () => {
  const api = useApi({ database: true });

  beforeEach(async () => {
    await given.regions();
  });

  async function companies(query: string): Promise<string[]> {
    const { body } = await api.get(`/api/customers?${query}`);
    return body.customers.map((customer: { company: string }) => customer.company);
  }

  it('finds José Álvarez typing jose, and Café Añejo typing anejo', async () => {
    await given.customer({ company: 'Café Añejo Roasters', contact: 'José Álvarez', city: 'Santa Fe', state: 'NM' });
    await given.customer({ company: 'Harper Logistics', contact: 'Andre Coleman', city: 'Pittsburgh', state: 'PA' });

    expect(await companies('q=jose')).toEqual(['Café Añejo Roasters']);
    expect(await companies('q=anejo')).toEqual(['Café Añejo Roasters']);
  });

  it('finds Jose and José typing José', async () => {
    await given.customer({ company: 'Blue Mesa Brewing', contact: 'Jose Martinez' });
    await given.customer({ company: 'Café Añejo Roasters', contact: 'José Álvarez' });
    await given.customer({ company: 'Harper Logistics', contact: 'Andre Coleman' });

    expect(await companies('q=Jos%C3%A9')).toEqual(['Blue Mesa Brewing', 'Café Añejo Roasters']);
  });

  it('finds Peña & Sons typing pena, among spaces', async () => {
    await given.customer({ company: 'Peña & Sons Dental', city: 'Tucson', state: 'AZ' });
    await given.customer({ company: 'Harbor Dental', city: 'Boston', state: 'MA' });

    expect(await companies('q=%20%20pena%20%20')).toEqual(['Peña & Sons Dental']);
  });
});
