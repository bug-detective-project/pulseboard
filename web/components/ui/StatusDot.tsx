const STATUSES = {
  paid: { word: 'Paid', color: 'text-ok' },
  refunded: { word: 'Refunded', color: 'text-warn' },
};

/** A state is a dot and a word, never a pill. */
export function StatusDot({ status }: { status: keyof typeof STATUSES }) {
  const { word, color } = STATUSES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.07em] whitespace-nowrap uppercase before:size-[7px] before:rounded-full before:bg-current before:content-[''] ${color}`}
    >
      {word}
    </span>
  );
}
