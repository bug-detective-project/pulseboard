/** A small line of the period under an indicator, drawn in SVG from the values in order. */
export function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) {
    return null;
  }
  const low = Math.min(...values);
  const span = Math.max(...values) - low || 1;
  const points = values.map((value, index) => `${((index / (values.length - 1)) * 100).toFixed(2)},${(28 - ((value - low) / span) * 26).toFixed(2)}`);
  return (
    <svg className="mt-2 block h-[30px] w-full overflow-visible" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">
      <path className="fill-chart/14" d={`M0,30 L${points.join(' L')} L100,30 Z`} />
      <polyline className="fill-none stroke-chart [stroke-width:1.5] [vector-effect:non-scaling-stroke]" points={points.join(' ')} />
    </svg>
  );
}
