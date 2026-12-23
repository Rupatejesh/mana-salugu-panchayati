# Financial Data Dictionary — SALUGU 360° (Phase 12)

> **Golden Rule:** Every monetary field is stored as **exact non-negative integer paise** (`100 paise = ₹1.00`) or `null`. **`null` means unknown / unverified and MUST NEVER be displayed or aggregated as `₹0.00`.**

## Separated Financial Stages (Do Not Treat as Interchangeable)

| Field (`DevelopmentProject`) | Storage                 | Meaning                                                                                                           | Can Be Zero (`0`)?      |
| :--------------------------- | :---------------------- | :---------------------------------------------------------------------------------------------------------------- | :---------------------- |
| `proposedPaise`              | Integer paise \| `null` | Initial estimated cost proposed in GPDP / Gram Sabha proposal                                                     | Only if officially zero |
| `sanctionedPaise`            | Integer paise \| `null` | Amount approved in Administrative Sanction (`adminSanctionRef`)                                                   | Only if officially zero |
| `allocatedPaise`             | Integer paise \| `null` | Budgetary allocation earmarked for this FY/work                                                                   | Only if officially zero |
| `releasedPaise`              | Integer paise \| `null` | Funds physically released / transferred for the work                                                              | Only if officially zero |
| `committedPaise`             | Integer paise \| `null` | Work order / contract commitment entered                                                                          | Only if officially zero |
| `expenditurePaise`           | Integer paise \| `null` | Actual verified payment / voucher expenditure incurred                                                            | Only if officially zero |
| `refundPaise`                | Integer paise \| `null` | Verified refunds, recoveries, or adjustments                                                                      | Only if officially zero |
| `reconciledBalancePaise`     | Integer paise \| `null` | **Only populated when reconciled against official cashbook/bank statements** — never guessed by naive subtraction | Only when reconciled    |

## Ledger (`FinancialTransaction`) & Double-Counting Guard

- **Append-only:** Verified financial ledger entries (`sanction | allocation | release | commitment | expenditure | refund | adjustment`) are **never overwritten**. Corrections create a new entry with `isReversal: true` and `reversalOfId`.
- **Duplicate protection:** Every transaction requires a unique `idempotencyKey` (`409 DUPLICATE_TRANSACTION` on replay).
- **Dashboard aggregation:** `/api/v1/development/dashboard` sums strictly at the **project grain** (`sumPaiseStrict`) so ledger entries are **never double-counted** on top of project totals.
- **Indian Financial Year:** Runs **April 1 to March 31** (`YYYY-YY`, e.g., `2026-04-01` → `2026-27`; `2026-03-31` → `2025-26`).
