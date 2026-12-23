# Financial Integrity Audit — SALUGU 360° (Phase 17)

- **Exact Arithmetic:** All monetary storage & aggregation uses exact **safe-integer paise** (`null` ≠ `₹0`). Verified zero floating-point rounding drift.
- **Double-Counting Guard:** Dashboard aggregates strictly at the project grain; ledger entries are never added on top of project totals.
- **Idempotency & Concurrency:** Unique `idempotencyKey` prevents duplicate ledger entries (`409`). Concurrent `Promise.all` reversals resolve strictly `[200, 409]` via atomic `findOneAndUpdate` CAS.
- **Mid-Write Rollback:** Fault-injection test (`phase14.integration.test.js`) confirms that if `FinancialTransaction.create()` throws midway, the original transaction status reverts cleanly to `published` with `0` orphan reversal records.
- **Process-Interruption Limitation (Honest):** If the Node.js process crashes _between_ `findOneAndUpdate` and the `catch` rollback block on a standalone topology, manual reconciliation would be required. Before high-volume production fiscal operations, wrap reversal pairs inside native MongoDB Atlas replica-set multi-document transactions (`session.withTransaction`).
- **Live Data Integrity:** `0` fabricated rupees seeded in live Atlas `salugu360`.
