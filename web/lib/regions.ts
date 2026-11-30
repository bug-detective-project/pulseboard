/**
 * The four regions of the company, for the picker in the top bar. They are here as well as in the
 * API's /api/regions, so the picker draws with the bar instead of waiting for an answer.
 */
export const REGIONS = [
  { id: 1, name: 'West' },
  { id: 2, name: 'Mountain' },
  { id: 3, name: 'Midwest' },
  { id: 4, name: 'Northeast' },
];

/** The name of a region, or undefined for every region. */
export function regionName(regionId: number | undefined): string | undefined {
  return REGIONS.find((region) => region.id === regionId)?.name;
}

/** What a screen's heading calls the region chosen: "Mountain" or "all regions". */
export function regionLabel(regionId: number | undefined): string {
  return regionName(regionId) ?? 'all regions';
}
