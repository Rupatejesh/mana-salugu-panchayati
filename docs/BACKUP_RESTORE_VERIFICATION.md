# Backup & Restore Verification — SALUGU 360° (Phase 19)

- **Procedure:** Follow `docs/BACKUP_AND_RECOVERY_GUIDE.md` using `mongodump` / `mongorestore` against an **isolated** database (`salugu360_restore_test`).
- **Safety:** Never overwrite live `salugu360` with test dumps. Never run destructive `docker system prune --volumes` commands.
- **Current Status:** Documented & ready; scheduled encrypted offsite backups and a dry-run restore test are recommended right after Phase 20 production launch approval.
