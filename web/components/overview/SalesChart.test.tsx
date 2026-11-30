import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fillDays } from '../../lib/overview/fill-days';
import SalesChart, { shortMoney } from './SalesChart';

const DAYS = fillDays(
  [
    { day: '2026-11-16', revenueCents: 1_574_700, sales: 94 },
    { day: '2026-11-27', revenueCents: 2_184_700, sales: 131 },
    { day: '2026-12-01', revenueCents: 1_610_200, sales: 96 },
    { day: '2026-12-15', revenueCents: 980_000, sales: 59 },
  ],
  '2026-11-16',
  '2026-12-15',
);

describe('SalesChart', () => {
  it('writes the scale in thousands without rounding a half away', () => {
    expect([0, 50_000, 150_000, 450_000, 2_400_000].map(shortMoney)).toEqual(['$0', '$500', '$1.5k', '$4.5k', '$24k']);
  });

  it('draws one bar a day', () => {
    const { container } = render(<SalesChart days={DAYS} width={600} />);

    expect(container.querySelectorAll('[data-day]')).toHaveLength(30);
    expect(container.querySelector('[data-day="2026-11-26"]')).toHaveAttribute('data-kind', 'zero');
    expect(container.querySelector('[data-day="2026-12-15"]')).toHaveAttribute('data-kind', 'today');
  });

  it('spaces the scale evenly, from $0 to a round top', () => {
    const { container } = render(<SalesChart days={fillDays([{ day: '2026-11-20', revenueCents: 513_000, sales: 30 }], '2026-11-16', '2026-12-15')} width={600} />);

    const dollars = [...container.querySelectorAll('text')]
      .map((text) => text.textContent ?? '')
      .filter((text) => text.startsWith('$'))
      .map((text) => Number(text.replace(/[$k]/g, '')) * (text.endsWith('k') ? 1000 : 1));
    const steps = dollars.slice(1).map((value, index) => value - dollars[index]);
    expect(dollars[0]).toBe(0);
    expect(new Set(steps).size).toBe(1);
  });

  it('keeps a scale for a period with no sale', () => {
    const empty = fillDays([], '2026-11-16', '2026-12-15');
    const { container } = render(<SalesChart days={empty} width={600} />);

    // Recharts draws the labels of the scale in a layer of their own; they are the texts in dollars.
    const ticks = [...container.querySelectorAll('text')].map((text) => text.textContent ?? '').filter((text) => text.startsWith('$'));
    expect(ticks.length).toBeGreaterThan(1);
    expect(new Set(ticks).size).toBe(ticks.length);
  });

  it('names today and the days with no sale in its description', () => {
    const twoDays = [
      { day: '2026-11-25', revenueCents: 2000, sales: 1 },
      { day: '2026-11-26', revenueCents: 0, sales: 0 },
      { day: '2026-11-27', revenueCents: 5000, sales: 2 },
      { day: '2026-11-28', revenueCents: 0, sales: 0 },
      { day: '2026-11-29', revenueCents: 1000, sales: 1 },
    ];
    render(<SalesChart days={twoDays} width={600} />);

    expect(screen.getByRole('img')).toHaveAccessibleName(
      'Sales by day from Nov 25 to Nov 29, 2026. The best day was Friday, Nov 27, with $50.00. No sale on Thursday, Nov 26 and Saturday, Nov 28. Today, Sunday, Nov 29: $10.00 so far.',
    );
  });
});
