# WCAG 2.2 AA Checklist — SALUGU 360°

- [x] Skip-to-main-content link present (`AppShell.jsx`)
- [x] Dynamic `<html lang="te|en">` updated on language switch
- [x] Visible `:focus-visible` outlines (`index.css`)
- [x] Text resizing controls (`A-` / `A` / `A+`), High Contrast, and Reduced Motion toggles
- [x] `prefers-reduced-motion` media query honored (disables visualizer/welcome pulse animations)
- [x] Color contrast verified via `axe-core` (`0` violations; `--color-status-pending: #7a4c00`)
- [x] Target size verified via `axe-core` (`0` violations; `/login` eye button `36px × 42px`)
- [x] `Escape` dismisses Grand Launch Welcome dialog & Gallery Lightbox
- [x] Accessible list alternative provided alongside Leaflet `/map`
- [x] `aria-live="polite"` announcements on Search results & AI chat
- [ ] Manual screen-reader pass (NVDA / Android TalkBack) recommended in Phase 18
