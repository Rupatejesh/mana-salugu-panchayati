# Final Accessibility Report — SALUGU 360° (Phase 18)

- **Automated Engine:** `@axe-core/playwright` (`wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`).
- **Views Verified (`0` Violations):** Grand Launch Dialog, `/`, `/rights`, `/schemes`, `/health`, `/heritage`, `/map`, `/search`, `/ai-assistant`, `/grievances`, `/login` (plus extended Phase 18 scan recorded in `TEST_REPORT.md`).
- **Key Fixes Delivered:** `--color-status-pending` darkened to `#7a4c00` (~`6.1:1`), `/login` eye button enlarged to `36px × 42px`, `1024px` overflow fixed (`xl:` breakpoint), `Escape` dialog dismissal, `aria-live="polite"` announcements, `prefers-reduced-motion` honored.
- **Manual Limitation (Honest):** Automated `axe-core` scans do **not** replace physical-device testing with **NVDA** (Windows) or **TalkBack** (Android Telugu speech voice). Manual acceptance checklist remains in `docs/WCAG_2_2_AA_CHECKLIST.md`. Formal legal WCAG certification is not claimed.
