# Cloudinary Setup Guide — SALUGU 360° (Optional Cloud Storage)

> **Current Status:** **NOT CONFIGURED.** Direct cloud binary uploads are honestly disabled (`503 STORAGE_NOT_CONFIGURED`) until you add your own Cloudinary credentials to `server/.env`. Zero paid plans or keys have been created automatically.

## 1. Create a Free Cloudinary Account (Owner Action)

1. Sign up at https://cloudinary.com/ (free plan — check current credit limits before public launch).
2. From the **Dashboard**, note your:
   - `Cloud Name`
   - `API Key`
   - `API Secret` (never expose in `client/` or commit to Git!)

## 2. Configure `server/.env` (Backend Only)

Add these variables privately in `server/.env`:

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Restart the backend server. `GET /api/v1/community-media/status` will automatically switch to `configured: true`.

## 3. Security Architecture Already Built

- `POST /api/v1/community-media/uploads/sign` requires JWT authentication, validates MIME type (`jpeg/png/webp`, `mp4/webm`) and file size (`≤10 MB` images / `≤60 MB` videos), and returns a short-lived SHA-1 signed upload payload (`folder`, `publicId`, `timestamp`).
- `CLOUDINARY_API_SECRET` **never leaves the server**.
- Recommended Cloudinary upload preset settings: strip EXIF GPS metadata, enforce auto-format (`f_auto`) & auto-quality (`q_auto`) for rural low-bandwidth savings.
- Verify **real** upload, moderation approval, rendering, and deletion end-to-end before announcing live uploads to citizens.
