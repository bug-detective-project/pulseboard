import { expect, test } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';
import { dollars, overview } from '../../../support/app.ts';

const ENTITIES: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#x27;': "'", '&#39;': "'" };

/**
 * The HTML the server sends for `path`, as `curl` gets it, with React's entities turned back into
 * text. Before any script runs, the whole response is what the reader can have: the page may
 * stream its content after a fallback, and it still counts as sent by the server.
 */
async function serverHtml(request: APIRequestContext, path: string): Promise<string> {
  const response = await request.get(path);
  expect(response.ok(), `GET ${path}`).toBe(true);
  return (await response.text()).replace(/&(amp|lt|gt|quot|#x27|#39);/g, (entity) => ENTITIES[entity]);
}

test.describe('Ticket front-1: the overview comes drawn from the server', () => {
  test('the HTML the server sends for the overview already has the notice, the revenue of the 30 days and the latest sales', async ({ request }) => {
    const data = await overview(request, 30);
    expect(data.notice, 'the sample data has a notice on the app\'s day').not.toBeNull();
    expect(data.latest.length).toBeGreaterThan(0);

    const html = await serverHtml(request, '/');

    expect(html).toContain(data.notice!.title);
    expect(html).toContain(dollars(data.revenueCents));
    expect(html).toContain(data.latest[0].customer);
  });

  test('a period chosen in the address comes drawn as well', async ({ request }) => {
    const data = await overview(request, 7);

    const html = await serverHtml(request, '/?days=7');

    expect(html).toContain(dollars(data.revenueCents));
  });
});
