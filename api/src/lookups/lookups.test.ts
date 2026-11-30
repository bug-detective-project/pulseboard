import { beforeEach, describe, expect, it } from 'vitest';
import { useApi } from '../test/api';
import { given } from '../test/given';

describe('GET /api/regions and /api/sellers', () => {
  const api = useApi({ database: true });

  beforeEach(async () => {
    await given.regions();
    await given.seller({ name: 'Zoë Lindqvist', regionId: 3 });
    await given.seller({ name: 'Marisol Vega', regionId: 1 });
  });

  it('lists the four regions in order', async () => {
    const { body } = await api.get('/api/regions');
    expect(body).toEqual({
      regions: [
        { id: 1, name: 'West' },
        { id: 2, name: 'Mountain' },
        { id: 3, name: 'Midwest' },
        { id: 4, name: 'Northeast' },
      ],
    });
  });

  it('lists the sellers by name, of every region or of one', async () => {
    expect((await api.get('/api/sellers')).body).toEqual({
      sellers: [
        { id: 2, name: 'Marisol Vega', region: 'West' },
        { id: 1, name: 'Zoë Lindqvist', region: 'Midwest' },
      ],
    });
    expect((await api.get('/api/sellers?regionId=3')).body).toEqual({ sellers: [{ id: 1, name: 'Zoë Lindqvist', region: 'Midwest' }] });
  });
});
