# Docker Compose Guide — SALUGU 360°

- **File:** `docker-compose.yml` (validated via `docker compose config --quiet` → exit `0`).
- **Private Network:** `salugu360_private_net` (`bridge`). Only `127.0.0.1:8080` is bound on the host (`server:5000` stays internal behind Nginx!).
- **Hardening:** `no-new-privileges:true`, `mem_limit` (`512m` server / `256m` client), `cpus` caps, `restart: unless-stopped`, zero Docker socket mounts, zero privileged flags.
- **Isolated Test Replica Set:** `docker compose --profile test-db up -d mongo-rs-test` (ephemeral `tmpfs`, never replaces live Atlas!).
