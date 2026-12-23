# GIS Data Dictionary — SALUGU 360°

> **Phase:** Phase 14 (`v0.14.0`) · **CRS:** WGS84 (`EPSG:4326`) · **Ordering:** GeoJSON `[longitude, latitude]`

## Collection: `geographic_features`

| Field              | Type               | Validation / Notes                                                                                                                                                                                                                                                                   |
| :----------------- | :----------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `slug`             | `string` (unique)  | Lowercase kebab-case identifier                                                                                                                                                                                                                                                      |
| `featureType`      | `enum`             | `gp_boundary`, `ward_boundary`, `revenue_village_boundary`, `habitation`, `settlement`, `public_road`, `school`, `anganwadi`, `healthcare`, `drinking_water`, `govt_office`, `community_hall`, `agriculture_infra`, `development_project`, `emergency_facility`, `cultural_landmark` |
| `scopeLevel`       | `enum`             | `asr_regional_reference` \| `salugu_verified`                                                                                                                                                                                                                                        |
| `name`             | `{ en, te }`       | Bilingual feature label                                                                                                                                                                                                                                                              |
| `geometry`         | GeoJSON            | `Point`, `LineString`, or closed `Polygon` (`2dsphere` indexed; finite `[lng, lat]` strictly validated)                                                                                                                                                                              |
| `wardId`           | `ObjectId \| null` | Reference to `wards` collection (zero duplication)                                                                                                                                                                                                                                   |
| `sourceReference`  | `string`           | Authoritative LGD / Govt. GIS / verified field record                                                                                                                                                                                                                                |
| `accuracyMeta`     | `string`           | Positional accuracy & survey method                                                                                                                                                                                                                                                  |
| `isSensitive`      | `boolean`          | When `true`, permanently excluded from public APIs                                                                                                                                                                                                                                   |
| `publicVisibility` | `boolean`          | Explicit public opt-in flag                                                                                                                                                                                                                                                          |
| `verification`     | object             | Status, reviewer, notes, `lastVerifiedDate`                                                                                                                                                                                                                                          |

## Map Provider & Attribution

- **Library:** `leaflet@1.9.4` + `react-leaflet@5.0.0` (React 19 compatible, lazy-split `vendor-map` chunk `45.29 kB` gzip)
- **Tiles:** OpenStreetMap (`https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`)
- **Mandatory Attribution:** `© OpenStreetMap contributors (ODbL)`
- **Policy:** Comply with OSMF Tile Usage Policy (no bulk scraping, respect caching headers).
