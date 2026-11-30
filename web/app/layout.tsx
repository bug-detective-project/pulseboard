import { GeistSans } from 'geist/font/sans';
import type { Metadata } from 'next';
import { type ReactNode, Suspense } from 'react';
import { TopBar, TopBarPlaceholder } from '../components/shell/TopBar';
import { apiGet } from '../lib/api/server';
import { ChartsProvider } from './charts-provider';
import './globals.css';

export const metadata: Metadata = {
  title: 'PulseBoard',
  description: 'The sales of Harbor & Pine Supply',
};

/** The app's day, for the bar; the bar goes without it when the API does not answer. */
async function appDay(): Promise<string | undefined> {
  try {
    return (await apiGet<{ today: string }>('/today')).today;
  } catch {
    return undefined;
  }
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const today = await appDay();
  return (
    <html lang="en" className={GeistSans.variable}>
      <body className="font-sans antialiased">
        <Suspense fallback={<TopBarPlaceholder today={today} />}>
          <TopBar today={today} />
        </Suspense>
        <ChartsProvider>
          <main className="mx-auto grid w-full max-w-[1400px] content-start gap-4 p-5 max-md:gap-3.5 max-md:p-3.5">{children}</main>
        </ChartsProvider>
      </body>
    </html>
  );
}
