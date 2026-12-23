# Backup & Disaster Recovery Guide — SALUGU 360°

> **Safety Notice:** Never test restorations directly against the live `salugu360` database. Use an isolated staging/local database.

## 1. MongoDB Atlas Backups

- **Free Tier (`M0`):** Perform scheduled logical exports with `mongodump --uri="$MONGODB_URI" --db=salugu360 --out=./backup-YYYY-MM-DD` stored encrypted offline (never commit dumps to Git!).
- **Paid Tiers (`M10+`, optional future upgrade):** Enable Atlas Continuous Cloud Backup + Point-in-Time Recovery (requires explicit user approval before upgrading).

## 2. Restoration Procedure (Isolated Verification First)

1. Restore into a **separate** DB name (e.g., `salugu360_restore_test`): `mongorestore --nsFrom="salugu360.*" --nsTo="salugu360_restore_test.*" ./backup-YYYY-MM-DD/salugu360`.
2. Compare collection counts against latest baseline (`panchayats`, `permissions`, `roles`, `legal_articles`, `schemes`, `community_resources`, `heritage_articles`, `audit_logs`).
3. Verify zero duplicate slugs and intact financial paise fields.

## 3. Configuration, Media & Code Recovery

- **Source code:** Maintain private/approved Git remotes with tagged releases (`v0.15.0`).
- **Environment variables:** Store `MONGODB_URI`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, and optional `CLOUDINARY_*` keys in a secure password manager — never in Git or chat.
- **Media:** Back up owner-provided audio/artwork (`client/public/audio/`, `client/public/images/`) and authorized Cloudinary buckets independently.
