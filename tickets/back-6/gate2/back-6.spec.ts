import { expect, test } from '@playwright/test';
import { API_URL, salesPage } from '../../../support/app.ts';

interface Schema {
  $ref?: string;
  type?: string;
  properties?: Record<string, Schema>;
  items?: Schema;
  allOf?: Schema[];
}

interface OpenApi {
  paths: Record<string, Record<string, { responses: Record<string, { content?: Record<string, { schema: Schema }> }> }>>;
  components: { schemas: Record<string, Schema> };
}

/** The routes that read, as the documentation of the main branch lists them. */
const READS = ['/api/customers', '/api/goals/current', '/api/overview', '/api/regions', '/api/reports/sales', '/api/sales', '/api/sales/{id}', '/api/sellers', '/api/today'];

/** The schema behind a $ref, with the properties of the schemas it extends. */
function resolve(schema: Schema, document: OpenApi): Schema {
  if (schema.$ref) {
    return resolve(document.components.schemas[schema.$ref.split('/').pop()!], document);
  }
  if (schema.allOf) {
    const parts = schema.allOf.map((part) => resolve(part, document));
    return { type: 'object', properties: Object.assign({}, ...parts.map((part) => part.properties ?? {})) };
  }
  return schema;
}

/** Every place where the documented fields and the fields of the answer differ. */
function differences(value: unknown, schema: Schema, document: OpenApi, at: string): string[] {
  const resolved = resolve(schema, document);
  if (value === null || value === undefined) {
    return [];
  }
  if (Array.isArray(value)) {
    return value.length > 0 && resolved.items ? differences(value[0], resolved.items, document, `${at}[0]`) : [];
  }
  if (typeof value !== 'object' || !resolved.properties) {
    return [];
  }
  const documented = Object.keys(resolved.properties);
  const answered = Object.keys(value);
  const found = [
    ...documented.filter((field) => !answered.includes(field)).map((field) => `${at}.${field} is documented but not answered`),
    ...answered.filter((field) => !documented.includes(field)).map((field) => `${at}.${field} is answered but not documented`),
  ];
  for (const field of documented.filter((name) => answered.includes(name))) {
    found.push(...differences((value as Record<string, unknown>)[field], resolved.properties[field], document, `${at}.${field}`));
  }
  return found;
}

test.describe('Ticket back-6: the documentation of the API describes the answers it gives', () => {
  test('for every route that reads, the documented fields are exactly the fields of the real answer', async ({ request }) => {
    const document = (await (await request.get(`${API_URL}/api/docs-json`)).json()) as OpenApi;
    const reads = Object.entries(document.paths)
      .filter(([, operations]) => operations.get?.responses['200']?.content?.['application/json'])
      .map(([path]) => path);
    expect(reads).toEqual(expect.arrayContaining(READS));
    const saleId = (await salesPage(request)).sales[0].id;

    const found: string[] = [];
    for (const path of reads) {
      const answer = await request.get(`${API_URL}${path.replace('{id}', String(saleId))}`);
      expect(answer.status(), path).toBe(200);
      const schema = document.paths[path].get.responses['200'].content!['application/json'].schema;
      found.push(...differences(await answer.json(), schema, document, path));
    }

    expect(found).toEqual([]);
  });

  test('the documentation still has its interface at /api/docs', async ({ request }) => {
    const page = await request.get(`${API_URL}/api/docs`);

    expect(page.status()).toBe(200);
    expect(await page.text()).toContain('swagger-ui');
  });
});
