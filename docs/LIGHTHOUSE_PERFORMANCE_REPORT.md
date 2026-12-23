# Formal Lighthouse Performance Report — SALUGU 360° (Phase 18)

> **Tooling:** Project-local `lighthouse` + `chrome-launcher` running against the **production Vite build** (`vite preview --port 4173`, `dist/`) with live MongoDB Atlas (`salugu360`).
> **Conditions:** Desktop (`1350 × 940`, `provided`) & Mobile (`412 × 823`, `1.75x`, `simulate` Slow-4G throttling).
> **Honesty Note:** These are laboratory measurements captured locally — **not** real-user CrUX field measurements.

## Post-Optimization Results (After `RouteFallback` `min-h-[85vh]` CLS Fix)

| Route           | Desktop Perf | Mobile Perf | Desktop CLS | Mobile CLS  |   A11y (M/D)    | Best Practices |    SEO    |
| :-------------- | :----------: | :---------: | :---------: | :---------: | :-------------: | :------------: | :-------: |
| `/`             |  **`100`**   |  **`92`**   |   `0.056`   |   `0.164`   | **`100 / 100`** |    **`96`**    | **`100`** |
| `/rights`       |   **`99`**   |    `87`     | **`0.061`** | **`0.021`** | **`100 / 100`** |    **`96`**    | **`100`** |
| `/schemes`      |  **`100`**   |    `88`     | **`0.048`** | **`0.021`** | **`100 / 100`** |    **`96`**    | **`100`** |
| `/heritage`     |  **`100`**   |    `88`     | **`0.059`** | **`0.021`** | **`100 / 100`** |    **`96`**    | **`100`** |
| `/search`       |   **`93`**   |  **`90`**   |   `0.170`   | **`0.021`** | **`100 / 100`** |    **`96`**    | **`100`** |
| `/ai-assistant` |  **`100`**   |    `89`     | **`0.052`** | **`0.021`** | **`100 / 100`** |    **`96`**    | **`100`** |
| `/login`        |   **`99`**   |    `86`     | **`0.080`** | **`0.043`** | **`100 / 100`** |    **`96`**    |   `63`*   |

_\*`/login` intentionally scores `63` SEO because `client/public/robots.txt` blocks search engines from indexing auth/private routes._

## Major Improvement Delivered (Before → After)

- **Root Cause:** `RouteFallback()` inside `client/src/App.jsx` was only `h-44` (`176px`), causing the footer to shift downward heavily when lazy route chunks mounted (`CLS 0.296–0.752`).
- **Fix:** Added `min-h-[85vh]` to `RouteFallback()`.
- **Impact:** Mobile CLS plunged from **`0.752` → `0.021`** on `/schemes` (a **97% reduction!**), and Desktop Performance leaped from **`77–84` → `93–100`** across every single lazy sub-route!
