import { REGIONS } from '../../lib/regions';
import { Icon } from '../ui/Icon';

/** Which region the screens show; '' is every region. */
export function RegionPicker({ value, onChange, disabled = false }: { value: string; onChange?: (region: string) => void; disabled?: boolean }) {
  return (
    <label className="inline-flex h-9 items-center gap-1.5 rounded-control border border-border bg-raised px-3 text-muted hover:bg-lifted">
      <Icon name="pin" />
      <span className="sr-only">Region</span>
      <select
        aria-label="Region"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange?.(event.target.value)}
        className="h-full border-0 bg-transparent p-0 text-sm font-medium text-ink"
      >
        <option value="">All regions</option>
        {REGIONS.map((region) => (
          <option key={region.id} value={String(region.id)}>
            {region.name}
          </option>
        ))}
      </select>
    </label>
  );
}
