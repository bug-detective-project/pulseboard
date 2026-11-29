import { beforeEach, describe, expect, it } from 'vitest';
import { useApi } from './test/api';
import { given } from './test/given';

interface Schema {
  $ref?: string;
  type?: string;
  properties?: Record<string, Schema>;
  items?: Schema;
  allOf?: Schema[];
  nullable?: boolean;
}

interface Document {
  paths: Record<string, Record<string, { responses: Record<string, { content?: Record<string, { schema: Schema }> }> }>>;
  components: { schemas: Record<string, Schema> };
}

/** The schema behind a $ref, with the properties of the schemas it extends. */
function resolve(schema: Schema, document: Document): Schema {
  if (schema.$ref) {
    return resolve(document.components.schemas[schema.$ref.split('/').pop() as string], document);
  }
  if (schema.allOf) {
    const parts = schema.allOf.map((part) => resolve(part, document));
    return { type: 'object', properties: Object.assign({}, ...parts.map((part) => part.properties ?? {})) };
  }
  return schema;
}

/** Every place where the documented fields and the fields of the answer differ, by path. */
function differences(value: unknown, schema: Schema, document: Document, at: string): string[] {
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
  const documented = Object.keys(resolved.properties).sort();
  const answered = Object.keys(value).sort();
  const found = [
    ...documented.filter((field) => !answered.includes(field)).map((field) => `${at}.${field} is documented but not answered`),
    ...answered.filter((field) => !documented.includes(field)).map((field) => `${at}.${field} is answered but not documented`),
  ];
  for (const field of documented.filter((name) => answered.includes(name))) {
    found.push(...differences((value as Record<string, unknown>)[field], resolved.properties[field], document, `${at}.${field}`));
  }
  return found;
}

describe('the documentation of the API', () => {
  const api = useApi({ database: true });
  let saleId: number;

  beforeEach(async () => {
    await given.regions();
    const seller = await given.seller({ name: 'José Ramírez', regionId: 2 });
    const cafe = await given.customer({ company: 'Café Añejo Roasters', ownerId: seller.id });
    await given.goal('2026-12', 42_000_000);
    saleId = (await given.sale({ soldAt: '2026-12-15T17:42:00Z', customerId: cafe.id, items: [{ quantity: 2, unitCents: 1250 }] })).id;
    await given.sale({ soldAt: '2026-11-10T18:00:00Z', customerId: cafe.id });
    await given.sale({ soldAt: '2026-11-11T18:00:00Z', customerId: cafe.id, status: 'refunded' });
  });

  it('serves the interface at /api/docs', async () => {
    const page = await api.get('/api/docs');
    expect(page.status).toBe(200);
    expect(page.text).toContain('swagger-ui');
  });

  it('documents exactly the fields the answer has', async () => {
    const document: Document = (await api.get('/api/docs-json')).body;
    const reads = Object.entries(document.paths)
      .filter(([, operations]) => operations.get?.responses['200']?.content?.['application/json'])
      .map(([path]) => path);
    expect(reads.sort()).toEqual([
      '/api/customers',
      '/api/goals/current',
      '/api/overview',
      '/api/regions',
      '/api/reports/sales',
      '/api/sales',
      '/api/sales/{id}',
      '/api/sellers',
      '/api/today',
    ]);

    const found: string[] = [];
    for (const path of reads) {
      const answer = await api.get(path.replace('{id}', String(saleId)));
      expect(answer.status, path).toBe(200);
      const schema = document.paths[path].get.responses['200'].content?.['application/json'].schema as Schema;
      found.push(...differences(answer.body, schema, document, path));
    }
    expect(found).toEqual([]);
  });
});
