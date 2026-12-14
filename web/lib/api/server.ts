import { ApiError, type Params, queryString, readAnswer, UNREACHABLE } from './errors';

/** Where the API listens, seen from the server of the site. */
const API_URL = process.env.API_URL ?? 'http://127.0.0.1:3001';

/** Reads the API from a server component; every request asks again, nothing is cached. */
export async function apiGet<T>(path: string, params?: Params): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api${path}${queryString(params)}`, { cache: 'no-store' });
  } catch {
    throw new ApiError(UNREACHABLE, 0);
  }
  return readAnswer<T>(response);
}

export { ApiError };
