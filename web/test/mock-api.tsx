import { vi } from 'vitest';

const REPLY = Symbol('reply');

/** An answer with a status other than 200, or the API not answering at all (status 0). */
export interface Reply {
  [REPLY]: true;
  status: number;
  body?: unknown;
}

export function reply(status: number, body?: unknown): Reply {
  return { [REPLY]: true, status, body };
}

/** The API down: fetch itself fails, as when nothing listens on the port. */
export const unreachable = reply(0);

/** What the fake API answers for each path ('/api/sales'): the body, a reply, or a function of the URL. */
export type Routes = Record<string, unknown>;

function isReply(value: unknown): value is Reply {
  return typeof value === 'object' && value !== null && REPLY in value;
}

/**
 * Replaces fetch with a fake API for one test (setup.ts puts fetch back). A path it does not know
 * answers 404. `calls` keeps every URL asked for, to check the parameters.
 */
export function mockApi(routes: Routes): { calls: URL[] } {
  const calls: URL[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = new URL(input instanceof Request ? input.url : String(input), 'http://localhost');
      calls.push(url);
      const route = routes[url.pathname];
      const value = typeof route === 'function' ? (route as (url: URL) => unknown)(url) : route;
      if (route === undefined) {
        return Response.json({ error: 'Not found' }, { status: 404 });
      }
      if (isReply(value)) {
        if (value.status === 0) {
          throw new TypeError('fetch failed');
        }
        return Response.json(value.body ?? {}, { status: value.status });
      }
      return Response.json(value);
    }),
  );
  return { calls };
}
