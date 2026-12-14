/** What the API answered instead of the data: its message, and the fields at fault for a form. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fields?: Record<string, string>,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** The message when the API cannot be reached at all. */
export const UNREACHABLE = 'The API is not answering. Start it with npm run dev (or npm run preview) and try again.';

export type Params = Record<string, string | number | undefined>;

/** The query of a request; empty values are left out. */
export function queryString(params: Params = {}): string {
  const search = new URLSearchParams();
  for (const [name, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      search.set(name, String(value));
    }
  }
  const text = search.toString();
  return text === '' ? '' : `?${text}`;
}

/** The data of an answer, or an ApiError with the API's own message. */
export async function readAnswer<T>(response: Response): Promise<T> {
  if (response.ok) {
    return (await response.json()) as T;
  }
  const body = (await response.json().catch(() => null)) as { error?: string; fields?: Record<string, string> } | null;
  if (!body?.error && response.status >= 500) {
    // Not an answer of the API: the site's /api could not reach it.
    throw new ApiError(UNREACHABLE, response.status);
  }
  throw new ApiError(body?.error ?? `The API answered ${response.status}`, response.status, body?.fields);
}
