/**
 * Shared UI badge class helper for crop water requirement levels.
 */
export function getWaterBadgeClass(water) {
  if (water === 'Low') return 'badge-green';
  if (water === 'Moderate') return 'badge-amber';
  return 'badge-red';
}
