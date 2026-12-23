# Financial Verification Checklist — SALUGU 360° (Phase 12)

Before any `DevelopmentProject` or `FinancialTransaction` moves from `pending_verification` to `verified` and `published`, an **independent reviewer** (never the draft author — enforced by `403 SELF_VERIFICATION_BLOCKED`) must verify:

1. **Primary Source Attached:** Official sanction order, eGramSwaraj work ID, MGNREGA muster/FTO reference, or AuditOnline report URL/PDF.
2. **Correct Financial Year:** Matches April 1 – March 31 Indian FY (`YYYY-YY`).
3. **Exact Paise Precision:** Rupee value converted cleanly (`₹1,00,000.50` → `10000050` paise); no floating-point rounding.
4. **`null` vs `₹0` Check:** Unknown stages remain `null` (never entered as `0`).
5. **No Double Counting:** Grant totals, project totals, and ledger entries are reconciled separately.
6. **Zero Private PII:** Contractor contact/public tender references only where legally publishable; no Aadhaar, personal bank accounts, or private phone numbers.
7. **Reconciled Balance Guard:** `reconciledBalancePaise` populated **only** after cross-checking against verified cashbook/passbook records.
8. **Photographic Honesty:** Work photographs must be genuine authorized images of the actual Salugu work — never stock photos presented as documentary evidence.
