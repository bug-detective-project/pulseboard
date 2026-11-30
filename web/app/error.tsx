'use client';

import { ErrorPanel } from '../components/ui/ErrorPanel';

/**
 * A page that broke while drawing. The pages show the API's own message when it does not answer;
 * this is for what nobody planned, whose details stay in the terminal of the site.
 */
export default function PageError({ reset }: { error: Error; reset: () => void }) {
  return <ErrorPanel message="This page could not be drawn. Try again; if it keeps failing, the terminal where the app runs says why." onRetry={reset} />;
}
