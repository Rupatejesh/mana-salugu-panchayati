/**
 * Exact integer-paise Indian currency formatter for SALUGU 360° (Phase 12).
 * NEVER turns `null`/`undefined` (unknown) into `₹0.00`!
 */
export function formatINR(paise, fallbackLabel = 'Pending Verification') {
  if (paise === null || paise === undefined) return fallbackLabel;
  if (!Number.isSafeInteger(paise)) return fallbackLabel;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(paise / 100);
}
