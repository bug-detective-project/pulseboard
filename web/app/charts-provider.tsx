'use client';

import { createContext, type ReactNode, use } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

/** The chart parts every page draws with, registered once for the whole app. */
const kit = { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis };
const ChartsContext = createContext(kit);

export function ChartsProvider({ children }: { children: ReactNode }) {
  return <ChartsContext value={kit}>{children}</ChartsContext>;
}

/** The chart parts, from the provider of the layout. */
export function useChartKit() {
  return use(ChartsContext);
}
