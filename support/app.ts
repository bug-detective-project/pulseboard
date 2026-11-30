/**
 * What the Gate 2 tests of PulseBoard share: the app's day, readers of the API (straight to the
 * API, past the site) and the customers of the full sample data that the tests name. The sample
 * is the same on every computer (generated without randomness from the app's day), so a name here
 * always finds the same customer.
 */
import type { APIRequestContext } from '@playwright/test';

/** The app's day in every QA run (PULSEBOARD_TODAY). */
export const TODAY = '2026-12-15';

/** Where the API answers, past the site: for the measures of time and of the database. */
export const API_URL = process.env.QA_API_URL ?? '';

/** The customers the tests use, by name. */
export const CUSTOMERS = {
  cafe: { company: 'Café Añejo Roasters', contact: 'José Álvarez' },
  pena: { company: 'Peña & Sons Dental', contact: 'Inés Peña' },
  bronte: { company: 'Brontë Bookkeeping', contact: 'Zoë Hart' },
  /** The only customer whose name has both its words, so a search for it finds one; last paid sale on Dec 10, 2026. */
  unique: { company: 'Saguaro Distillery', contact: 'Maria Lopez', lastPurchase: 'Dec 10, 2026' },
};

const DOLLARS = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/** Cents as the app writes them: 120490 is "$1,204.90". */
export function dollars(cents: number): string {
  return DOLLARS.format(cents / 100);
}

async function json<T>(request: APIRequestContext, path: string): Promise<T> {
  const response = await request.get(`${API_URL}${path}`);
  if (!response.ok()) {
    throw new Error(`GET ${path} answered ${response.status()}`);
  }
  return (await response.json()) as T;
}

export interface Overview {
  from: string;
  to: string;
  revenueCents: number;
  sales: number;
  averageCents: number;
  byDay: { day: string; revenueCents: number; sales: number }[];
  latest: { number: string; customer: string; soldAt: string; totalCents: number }[];
  notice: { title: string; text: string } | null;
}

export interface SalesReport {
  from: string;
  to: string;
  revenueCents: number;
  sales: number;
  refundedCents: number;
  refundedSales: number;
  bySeller: { name: string; sales: number; revenueCents: number }[];
}

export interface CurrentGoal {
  month: string;
  goalCents: number;
  revenueCents: number;
  dayOfMonth: number;
  daysInMonth: number;
}

/** The goal of the app's month and the revenue so far, all regions. */
export function currentGoal(request: APIRequestContext): Promise<CurrentGoal> {
  return json(request, '/api/goals/current');
}

/** The overview of the last `days` days, all regions. */
export function overview(request: APIRequestContext, days = 30): Promise<Overview> {
  return json(request, `/api/overview?days=${days}`);
}

/** A page of the sales list, with the parameters of GET /api/sales. */
export function salesPage(request: APIRequestContext, query = ''): Promise<{ total: number; sales: { id: number; number: string; soldAt: string }[] }> {
  return json(request, `/api/sales${query ? `?${query}` : ''}`);
}

/** The sales report of a period: a month (2026-11), ytd or all. */
export function report(request: APIRequestContext, period: string): Promise<SalesReport> {
  return json(request, `/api/reports/sales?period=${period}`);
}
