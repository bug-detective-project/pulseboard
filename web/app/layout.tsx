import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { type ReactNode, Suspense } from 'react';
import { TopBar, TopBarPlaceholder } from '../components/shell/TopBar';
import { apiGet } from '../lib/api/server';
import { ChartsProvider } from './charts-provider';
import './globals.css';

/*
 * The two fonts, bundled with the site and preloaded. `optional`: a font that is not ready for the
 * first paint is skipped for that page, never swapped in later, because a font arriving late
 * re-wraps the text and moves the layout (on a phone, the overview's notice grows a line).
 */
const inter = localFont({
  src: '../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
  weight: '100 900',
  display: 'optional',
  variable: '--font-inter',
});
const jetbrainsMono = localFont({
  src: '../../node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2',
  weight: '100 800',
  display: 'optional',
  variable: '--font-jetbrains-mono',
});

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
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans antialiased">
        <Suspense fallback={<TopBarPlaceholder today={today} />}>
          <TopBar today={today} />
        </Suspense>
        <ChartsProvider>
          <main className="mx-auto grid w-full max-w-[1400px] content-start gap-6 p-6 max-md:gap-3.5 max-md:p-3.5">{children}</main>
        </ChartsProvider>
      </body>
    </html>
  );
}
