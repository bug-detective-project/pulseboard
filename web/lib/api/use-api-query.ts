import { useEffect, useState } from 'react';
import { apiGet } from './client';
import { ApiError, type Params } from './errors';
import type { SellerList } from './types';

interface Result<T> {
  key: string;
  data?: T;
  error?: string;
}

/**
 * Reads the API from a client component, again whenever the parameters change. The last data
 * stays while the next answer loads; an answer to an older request is dropped.
 */
export function useApiQuery<T>(path: string, params: Params): { data?: T; error?: string; loading: boolean; retry: () => void } {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result<T>>();
  const [shown, setShown] = useState<T>();
  const queryKey = JSON.stringify(params);
  const key = `${path}?${queryKey}#${attempt}`;

  useEffect(() => {
    let current = true;
    apiGet<T>(path, JSON.parse(queryKey)).then(
      (data) => {
        if (current) {
          setResult({ key, data });
          setShown(data);
        }
      },
      (failure: unknown) => {
        if (current) {
          setResult({ key, error: failure instanceof ApiError ? failure.message : 'The data could not be loaded.' });
        }
      },
    );
    return () => {
      current = false;
    };
  }, [key, path, queryKey]);

  return {
    data: shown,
    error: result?.key === key ? result.error : undefined,
    loading: result?.key !== key,
    retry: () => setAttempt((count) => count + 1),
  };
}

/** The sellers of a region (every region when undefined), for the pickers; none while they load. */
export function useSellers(regionId: number | undefined): SellerList['sellers'] {
  const { data } = useApiQuery<SellerList>('/sellers', { regionId });
  return data?.sellers ?? [];
}
