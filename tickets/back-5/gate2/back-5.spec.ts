import { expect, test } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';
import { API_URL, CUSTOMERS } from '../../../support/app.ts';

interface CustomerPage {
  total: number;
  customers: { company: string; contact: string; city: string }[];
}

async function search(request: APIRequestContext, q: string): Promise<CustomerPage> {
  const response = await request.get(`${API_URL}/api/customers?q=${encodeURIComponent(q)}`);
  expect(response.ok(), `GET /api/customers?q=${q}`).toBe(true);
  return (await response.json()) as CustomerPage;
}

const companies = (page: CustomerPage) => page.customers.map((customer) => customer.company);

test.describe('Ticket back-5: the customer search finds a name whatever its accents', () => {
  test('words typed without accents find the names written with them', async ({ request }) => {
    expect(companies(await search(request, 'jose alvarez'))).toContain(CUSTOMERS.cafe.company);
    expect(companies(await search(request, 'anejo'))).toEqual([CUSTOMERS.cafe.company]);
    expect(companies(await search(request, 'pena sons'))).toContain(CUSTOMERS.pena.company);
    expect(companies(await search(request, 'bronte'))).toEqual([CUSTOMERS.bronte.company]);
    expect(companies(await search(request, 'zoe hart'))).toContain(CUSTOMERS.bronte.company);
  });

  test('a word typed with an accent finds the names written with it and without it', async ({ request }) => {
    const accented = await search(request, 'José');
    const plain = await search(request, 'jose');

    expect(accented.total).toBeGreaterThan(0);
    expect(accented.total).toBe(plain.total);
  });

  test('% is still text: it finds only names that have it', async ({ request }) => {
    const page = await search(request, '%');

    expect(page.customers.every((customer) => `${customer.company} ${customer.contact} ${customer.city}`.includes('%'))).toBe(true);
    expect(page.total).toBe(page.customers.length);
  });
});
