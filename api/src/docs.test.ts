import { describe, expect, it } from 'vitest';
import { useApi } from './test/api';

describe('the documentation of the API', () => {
  const api = useApi();

  it('serves the interface at /api/docs', async () => {
    const page = await api.get('/api/docs');
    expect(page.status).toBe(200);
    expect(page.text).toContain('swagger-ui');
  });
});
