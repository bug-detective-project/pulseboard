import { ApiError, type Params, queryString, readAnswer, UNREACHABLE } from './errors';

/** Reads the API from the browser, through the site's /api. */
export async function apiGet<T>(path: string, params?: Params): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}${queryString(params)}`);
  } catch {
    throw new ApiError(UNREACHABLE, 0);
  }
  return readAnswer<T>(response);
}

/** Writes through the API from the browser; the answer is what the API saved. */
export async function apiPut<T>(path: string, body: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  } catch {
    throw new ApiError(UNREACHABLE, 0);
  }
  return readAnswer<T>(response);
}

export { ApiError };
