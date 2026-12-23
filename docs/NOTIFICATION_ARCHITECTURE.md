# Notification Architecture — SALUGU 360°

- **Working Baseline:** In-app notifications stored in `notifications` collection (`Notification.model.js`).
- **Strict Ownership:** `GET /api/v1/notifications`, `/unread-count`, `PATCH /:id/read`, and `POST /read-all` filter strictly by `userId: req.user.id`. Cross-user reads return `404`.
- **Duplicate Prevention:** Sparse unique `idempotencyKey` rejects duplicate dispatches (`409 DUPLICATE_NOTIFICATION`).
- **Privacy:** Notification previews carry high-level bilingual summaries only — never private grievance notes, phones, or Aadhaar numbers. Deep links must be relative internal paths (`/...`, blocking open redirects `//...`).
