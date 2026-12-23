# Low-Bandwidth & Rural Accessibility Report — SALUGU 360°

- **Code Splitting:** Every route except `HomePage` is `React.lazy()` loaded. Heavy dependencies (`recharts` `125.83 kB` gzip, `leaflet` + `react-leaflet` `45.29 kB` gzip) load **only** on `/development`/`/transparency` and `/map` respectively.
- **Asset Efficiency:** Zero bloated stock hero videos or unoptimized photographs; brand mark & Eastern Ghats contours are lightweight inline SVGs (`< 1 kB`).
- **Font Loading:** Google Fonts loaded with `preconnect` hints & `display=swap` so Telugu/English text renders immediately with zero invisible text flash.
- **Zero Autoplay Media:** `AnthemPlayer` never fetches or autoplays audio on page load (`preload="metadata"` only when configured & explicitly opened).
- **Resilient Failure Handling:** Graceful error + retry banners when APIs fail; `/map` displays accessible text-list fallback if OpenStreetMap tiles fail offline or on slow 3G.
- **Privacy on Shared Phones:** Access tokens live strictly in memory (never `localStorage`), preventing credential leakage on shared village/kiosk devices.
