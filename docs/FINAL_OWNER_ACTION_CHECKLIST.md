# Final Owner Action Checklist — SALUGU 360° (Phase 22 Updated)

Complete these items at your own pace:

1. **Create Private GitHub Repo & Push (Approved):** Follow [GITHUB_PUBLICATION_REPORT.md](GITHUB_PUBLICATION_REPORT.md) to connect your new **private** GitHub repository and push the clean, secret-scanned local commit (`git remote add origin ... && git push -u origin master`).
2. **Official Mana Salugu Anthem (`KI-12`):** Place `mana-salugu-anthem.mp3` in `client/public/audio/`, `mana-salugu-cover.webp` in `client/public/images/`, and supply Telugu lyrics, English translation, credits, and usage rights confirmation ([ANTHEM_INTEGRATION_GUIDE.md](ANTHEM_INTEGRATION_GUIDE.md)).
3. **Manual Voice Acceptance Test (`KI-15`):** On Chrome/Android with a live microphone & speakers, test Telugu (`te-IN`) & English (`en-IN`) STT accuracy and check whether your OS/browser has a Telugu TTS voice pack installed.
4. **Authentic Village Photos:** Place consent-cleared Salugu photographs (EXIF GPS stripped) in `client/public/images/authentic/`.
5. **Optional External Services (Only If You Later Choose):**
   - **Gemini API:** Add `AI_PROVIDER=gemini` + `GEMINI_API_KEY` privately in `server/.env` ([GEMINI_INTEGRATION_GUIDE.md](GEMINI_INTEGRATION_GUIDE.md)).
   - **Cloudinary:** Add `CLOUDINARY_*` privately in `server/.env` for live Community Media uploads ([CLOUDINARY_SETUP_GUIDE.md](CLOUDINARY_SETUP_GUIDE.md)).
   - **TURN Server:** Configure Cloudflare Calls (`1 TB/mo` free) or `coturn` for strict symmetric-NAT cross-network **Salugu Connect** calls ([WEBRTC_DEPLOYMENT_REQUIREMENTS.md](WEBRTC_DEPLOYMENT_REQUIREMENTS.md)).
   - **Optional Docker:** Start Docker Desktop only if you later choose containerized runs (`KI-13`).
6. **External Civic/Specialist Verifications (`KI-01`, `KI-08`, `KI-09`, `KI-10`):** Obtain official Salugu GP records and qualified legal/scheme/medical/agri/education sign-offs before marking pending guides as `verified`.
7. **VS Code Extension Notices (If Any Remain):** Paste or copy any remaining items from the VS Code **Problems** tab so we can address extension-specific notices if needed.
