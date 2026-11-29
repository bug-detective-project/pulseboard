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

export { ApiError };
