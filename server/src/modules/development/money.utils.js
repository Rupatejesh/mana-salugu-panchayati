/**
 * Exact integer-paise financial helpers (Phase 12).
 * NEVER mixes floating-point rupee arithmetic or turns `null` (unknown) into `₹0`.
 */

/**
 * Safely sums an array of integer paise values ignoring `null`/`undefined`.
 * Returns `null` if NO non-null verified amounts exist (distinguishes unknown vs genuine ₹0).
 */
export function sumPaiseStrict(values = []) {
  let hasValue = false;
  let total = 0;
  for (const v of values) {
    if (v === null || v === undefined) continue;
    if (!Number.isSafeInteger(v) || v < 0) {
      throw new Error(`Invalid integer paise amount: ${String(v)}`);
    }
    hasValue = true;
    total += v;
  }
  return hasValue ? total : null;
}

/**
 * Computes Indian Financial Year (April 1 – March 31), e.g., 2026-04-01 -> '2026-27'.
 */
export function getIndianFinancialYear(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) throw new Error('Invalid date for financial year calculation.');
  const year = d.getUTCFullYear();
  const month = d.getUTCMonth(); // 0 = Jan, 3 = Apr
  const startYear = month >= 3 ? year : year - 1;
  const endShort = String((startYear + 1) % 100).padStart(2, '0');
  return `${startYear}-${endShort}`;
}

/**
 * Formats integer paise into Indian Rupee string (e.g., 12345678 -> '₹1,23,456.78').
 * Returns `null` when input is `null`/`undefined` (caller displays 'Pending Verification').
 */
export function formatINRFromPaise(paise) {
  if (paise === null || paise === undefined) return null;
  if (!Number.isSafeInteger(paise)) return null;
  const rupees = paise / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rupees);
}
