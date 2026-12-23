# Community Media Architecture — SALUGU 360° (Phase 21)

## Overview

**Salugu Community Media** (`/community-media`, API `/api/v1/community-media/*`) enables eligible registered citizens to organize and share village memories, festivals, agriculture, education, youth, sports, development, culture, and community achievements safely.

## Data Models (`server/src/models/CommunityMedia.model.js`)

- **`CommunityAlbum`**: user-created bilingual albums with privacy (`public`, `citizens_only`, `private`).
- **`CommunityPost`**: photo (`image/jpeg`, `image/png`, `image/webp`, `≤10 MB`) or video (`video/mp4`, `video/webm`, `≤60 MB`) metadata, `isAuthenticPhoto` flag, consent record, moderation status (`pending_review` default → `approved`/`rejected`/`removed`), likes, comments & reports counters.
- **`CommunityComment`**: moderated comments on approved posts (`≤500` chars).
- **`MediaReport`**: abuse reports (`{ postId, reporterId }` unique compound index prevents spam-duplicate reports).

## 9 Canonical Categories

`village_memories`, `festivals`, `agriculture`, `education`, `youth`, `sports`, `development`, `culture`, `community_achievements`.

## Security & Trust Controls

1. **No Anonymous Uploads:** Creating albums, posts, likes, comments, or reports requires valid JWT auth.
2. **Pre-Publication Moderation:** Citizen submissions ALWAYS start as `pending_review` and stay hidden from public feeds until a `media:manage` moderator approves them.
3. **Consent & Minor Safeguards:** API rejects submissions missing `rightsConfirmed` or `peopleConsentConfirmed` (`400 CONSENT_REQUIRED`), and rejects `involvesMinors: true` without `guardianConsentConfirmed: true` (`400 GUARDIAN_CONSENT_REQUIRED`).
4. **URL & Key Safety:** Blocks `..` path traversal and localhost/private SSRF URLs via `isSafeExternalHttpsUrl()`.
5. **Honest Storage Status:** `POST /uploads/sign` returns `503 STORAGE_NOT_CONFIGURED` until real Cloudinary credentials are configured in `server/.env`. Zero fake uploads are claimed or simulated.
6. **Owner Privacy & Deletion:** Users can edit privacy (`public`/`citizens_only`/`private`) or delete only their own posts (`403` otherwise); deleting a post cascades removal of its comments and reports.
