import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { mockApi, type Routes } from './mock-api';

/** Draws a component with the fake API answering its requests; `api.calls` has the URLs it asked for. */
export function renderWithApi(ui: ReactElement, routes: Routes = {}) {
  const api = mockApi(routes);
  return { ...render(ui), api };
}
