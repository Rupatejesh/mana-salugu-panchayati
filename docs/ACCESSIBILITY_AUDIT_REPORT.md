# Accessibility Audit Report — SALUGU 360° (Phase 17)

> **Tooling:** `@axe-core/playwright` (`wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`) in real Google Chrome + manual keyboard/focus checks.
> **Honesty Note:** Automated scans passing (`0` violations) does **not** constitute formal legal WCAG certification; screen-reader testing with NVDA/TalkBack on physical devices remains recommended before public launch.

## Automated Scan Summary — Post-Remediation

- **Total Views Scanned:** `11` (`/ (Grand Launch Dialog)`, `/`, `/rights`, `/schemes`, `/health`, `/heritage`, `/map`, `/search`, `/ai-assistant`, `/grievances`, `/login`)
- **Initial Violations Found:** `2` rule classes (`color-contrast` on `StatusPill` pending badge `#9a6300` on `#f4edd9` = `4.31:1`; `target-size` on `/login` password eye button `16px × 42px`).
- **Remediations Applied:**
  1. Darkened `--color-status-pending` in `client/src/index.css` (`#9a6300` → `#7a4c00`, ~`6.1:1` contrast ratio).
  2. Expanded `/login` password toggle button (`w-9`, `36px × 42px` ≥ `24px × 24px` WCAG 2.5.8).
- **Re-Scan Result:** **`0` violations across all `11` views!**
