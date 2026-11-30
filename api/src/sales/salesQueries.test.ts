import { beforeEach, describe, expect, it } from 'vitest';
import { useApi } from '../test/api';
import { given } from '../test/given';
import { countQueries } from '../test/queries';

describe('GET /api/sales, in queries', () => {
  const api = useApi({ database: true });

  beforeEach(async () => {
    await given.regions();
  });

  it('costs the same number of queries for 50 and for 200 rows, at most 3', async () => {
    const customer = await given.customer({ company: 'Harper Logistics' });
    for (let hour = 0; hour < 210; hour += 1) {
      await given.sale({ soldAt: new Date(Date.parse('2026-12-15T17:00:00Z') - hour * 3_600_000), customerId: customer.id, items: [{ unitCents: 1000 + hour }] });
    }

    const fifty = await countQueries(() => api.get('/api/sales?pageSize=50'));
    const twoHundred = await countQueries(() => api.get('/api/sales?pageSize=200'));

    expect(fifty).toBe(twoHundred);
    expect(fifty).toBeLessThanOrEqual(3);
  }, 30_000);
});
