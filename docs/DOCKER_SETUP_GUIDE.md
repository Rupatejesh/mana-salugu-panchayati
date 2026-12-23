# Docker Setup Guide (Windows) — SALUGU 360°

## Current Machine Status (Verified Phase 19)

- **Docker CLI:** `29.8.2` ✅
- **Docker Compose:** `v5.5.1` ✅
- **Docker Context:** `desktop-linux` ✅
- **Docker Desktop Engine:** **Not running during Phase 19 audit** (`dockerDesktopLinuxEngine` pipe not found).

## Steps to Start & Run Containers Locally

1. Open **Docker Desktop** from the Windows Start Menu and wait until the bottom-left status shows **Engine running**.
2. Verify in PowerShell:
   ```powershell
   docker info
   ```
3. Build and start SALUGU 360° (connects to existing Atlas `salugu360` using `server/.env`):
   ```powershell
   docker compose up --build -d
   docker compose ps
   ```
4. Check health: `curl http://localhost:8080/api/v1/health`
5. Stop cleanly without deleting volumes: `docker compose down`
