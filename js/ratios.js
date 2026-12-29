/**
 * Harmonic ratio validation for Eclipse Monochord.
 * Supported ratios: 1:2, 1:3, 2:3, 3:4, and 4:5.
 */
export const VALID_RATIOS = [
  { label: "1:3", value: 1 / 3 },
  { label: "1:2", value: 1 / 2 },
  { label: "2:3", value: 2 / 3 },
  { label: "3:4", value: 3 / 4 },
  { label: "4:5", value: 4 / 5 },
];

/**
 * Validates whether a numeric ratio matches one of the target harmonic ratios.
 * @param {number} value
 * @param {number} [tolerance=0.025]
 * @returns {{ valid: boolean, matchedLabel: string | null, nearestLabel: string, delta: number }}
 */
export function validateRatio(value, tolerance = 0.025) {
  let nearest = VALID_RATIOS[0];
  let minDiff = Math.abs(value - nearest.value);

  for (const item of VALID_RATIOS) {
    const diff = Math.abs(value - item.value);
    if (diff < minDiff) {
      nearest = item;
      minDiff = diff;
    }
  }

  return {
    valid: minDiff <= tolerance,
    matchedLabel: minDiff <= tolerance ? nearest.label : null,
    nearestLabel: nearest.label,
    delta: minDiff,
  };
}
