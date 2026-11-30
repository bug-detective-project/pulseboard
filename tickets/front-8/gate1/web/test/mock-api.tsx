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

/** A request the fake API received. */
export interface Received {
  url: URL;
  method: string;
  body: unknown;
}

/**
 * What the fake API answers for each path ('/api/sales'): the body, a reply, or a function of the
 * request that returns one of them (or a promise of one, to keep a request waiting).
 */
export type Routes = Record<string, unknown>;

function isReply(value: unknown): value is Reply {
  return typeof value === 'object' && value !== null && REPLY in value;
}

/**
 * Replaces fetch with a fake API for one test (setup.ts puts fetch back). A path it does not know
 * answers 404. `calls` keeps every URL asked for; `requests` also has the method and the body.
 */
export function mockApi(routes: Routes): { calls: URL[]; requests: Received[] } {
  const calls: URL[] = [];
  const requests: Received[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = new URL(input instanceof Request ? input.url : String(input), 'http://localhost');
      const request = { url, method: init?.method ?? 'GET', body: typeof init?.body === 'string' ? JSON.parse(init.body) : undefined };
      calls.push(url);
      requests.push(request);
      const route = routes[url.pathname];
      if (route === undefined) {
        return Response.json({ error: 'Not found' }, { status: 404 });
      }
      const value = typeof route === 'function' ? await (route as (url: URL, request: Received) => unknown)(url, request) : route;
      if (isReply(value)) {
        if (value.status === 0) {
          throw new TypeError('fetch failed');
        }
        return Response.json(value.body ?? {}, { status: value.status });
      }
      return Response.json(value);
    }),
  );
  return { calls, requests };
}
