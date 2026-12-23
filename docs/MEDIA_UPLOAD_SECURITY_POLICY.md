# Media Upload & Security Policy — SALUGU 360°

> **Phase:** Phase 14 (`v0.14.0`) · **Implementation:** `server/src/modules/media/mediaSecurity.js`

## Strict Security Controls

1. **No large binaries in MongoDB:** Only metadata (`MediaAsset`) is stored in MongoDB. When Cloudinary is unconfigured, `storageProvider` honestly reports `local_unconfigured` and `uploadsEnabled: false`.
2. **Allowlisted MIME types & size caps:**
   - Images: `image/jpeg`, `image/png`, `image/webp` (`5 MB` max)
   - Audio (incl. authorized Mana Salugu Anthem): `audio/mpeg`, `audio/wav` (`20 MB` max)
   - Documents: `application/pdf` (`20 MB` max)
   - Video: `video/mp4` (`50 MB` max)
3. **Explicitly blocked:** `.svg`/`.svgz` (`image/svg+xml` — prevents stored XSS), `.html`/`.htm`, `.js`/`.mjs`/`.php`, `.exe`/`.bat`/`.cmd`/`.sh`/`.ps1`/`.dll`/`.jar`.
4. **Magic-byte signature verification:** Checks raw leading bytes (`JPEG`, `PNG`, `WEBP`, `WAV`, `MP3`, `MP4`, `PDF`) against declared MIME type.
5. **Path traversal protection:** Rejects `..`, `/`, `\`, and null bytes; assigns randomized UUID storage keys (`<type>/<uuid><ext>`).
6. **EXIF/GPS removal policy:** Image assets must strip GPS/camera metadata before public publication (`exifStripped: true`).
7. **SSRF protection:** External URLs must be valid `https://` — rejects `localhost`, `::1`, `.local`/`.internal`, `127.x`, `10.x`, `172.16–31.x`, `192.168.x`, and cloud metadata `169.254.169.254`.
8. **Rate limiting & moderation:** `uploadCheckLimiter` (`30` req / `15 min`), draft-first moderation queue, mandatory `guardianConsentRef` for minors, and instant withdrawal workflow.

## Cloudinary Setup (Optional — Future)

Do **not** share secret keys in chat. When ready to enable live uploads, configure privately in `server/.env`:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
