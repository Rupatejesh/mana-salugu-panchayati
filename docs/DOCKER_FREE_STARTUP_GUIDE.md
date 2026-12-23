# Docker-Free Startup & Hosting Guide — SALUGU 360°

> **Docker is 100% OPTIONAL.** You do **not** need Docker Desktop installed or running to develop, test, or deploy **Mana Salugu Panchayati — SALUGU 360°**. Existing Dockerfiles, `docker-compose.yml`, and CI workflows are preserved safely for anyone who chooses containers later (`KI-13`).

## 1. Beginner-Friendly Windows Startup (3 Simple Steps)

You only need **Node.js (v20+ LTS / v24)** and your existing **MongoDB Atlas** account (with your `server/.env` already configured).

### Step 1 — Start the Backend API

Open **Windows PowerShell** inside the project folder and run:

```powershell
npm --prefix server run dev
```

Wait until you see: `SALUGU 360° backend started` with `dbConnected: true`.

### Step 2 — Start the Frontend Website

Open a **second PowerShell window** inside the project folder and run:

```powershell
npm --prefix client run dev
```

### Step 3 — Run Tests Anytime (No Docker Needed)

```powershell
npm --prefix server run test
npm --prefix client run test
npm --prefix client run build
```

> **Tip (Dynamic Internet IP on Atlas):** If your home ISP changes your IP address and MongoDB Atlas rejects connections with `SSL alert number 80`, add your new single IP (`/32`) under **Atlas → Security → Network Access**. Never use `0.0.0.0/0`.

---

## 2. Cloud Hosting Evaluation — Free-Tier Realities (No Approval Yet)

| Platform                    | Role                             | Verified Free-Tier Limits (2025–2026)                                                                             | Key Caveat for SALUGU 360°                                                                                                                                                                   |
| :-------------------------- | :------------------------------- | :---------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Vercel Hobby**            | Frontend (React/Vite static SPA) | **100 GB** data transfer/mo, **10 GB** origin transfer, **1M** CDN requests, pauses on overage (no surprise bill) | **Strictly non-commercial only.** Acceptable for an independent non-commercial civic initiative; upgrade to Pro (\$20/mo/seat) if ever monetized.                                            |
| **Render Free Web Service** | Backend (Express 5 + Socket.IO)  | **750 free hrs/mo** per workspace, **5 GB** outbound bandwidth/mo, **512 MB RAM**, **500 build mins/mo**          | **Spins down after 15 min idle** (~1-minute cold start!). **Ephemeral filesystem** (never store uploads on disk — use Cloudinary!). Active Socket.IO video-call signaling drops if sleeping. |
| **MongoDB Atlas M0**        | Database (`salugu360`)           | **512 MB** shared cluster, strict TLS, native replica set                                                         | Free tier suitable for pilot & verified public records; add IP allowlist carefully for cloud hosts.                                                                                          |

### Honest Recommendation

- **For local use & demos:** Run natively with `npm --prefix server run dev` + `npm --prefix client run dev` (zero cost, instant startup, zero cold start!).
- **For future public pilot:** Vercel Hobby (frontend) + Render Free (backend, accepting ~1 min wake-up) OR a low-cost always-on paid tier (\$7/mo Render Starter or similar) **only when explicitly approved** if real-time **Salugu Connect** calls need zero cold-start latency.
