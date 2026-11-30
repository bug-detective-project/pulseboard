import { Icon } from './Icon';

/** The heading of a column the list can be sorted by. */
export function SortButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex cursor-pointer items-center gap-1.5 uppercase">
      {label}
      <Icon name="sort" className="size-3" />
    </button>
  );
}
