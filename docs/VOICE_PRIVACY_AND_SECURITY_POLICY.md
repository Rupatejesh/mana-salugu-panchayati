# Voice Privacy & Security Policy — SALUGU AI SAHAYAKUDU

1. **Explicit Consent Only:** Microphone capture begins **only** after a visitor explicitly taps the microphone button and approves the browser permission prompt. Continuous background listening is prohibited.
2. **Zero Raw Audio Retention:** SALUGU 360° never records, uploads, or stores raw microphone audio files in MongoDB or server storage.
3. **External Vendor Disclosure:** The browser Web Speech API (Chrome/Edge) streams speech audio to the browser vendor's cloud servers to generate transcripts; optional future Gemini/Bhashini/Google Cloud adapters process scrubbed text/audio on external servers only when explicitly enabled.
4. **No Conversation Persistence:** Active session context (`≤ 6` turns) lives only in browser memory and clears immediately on Clear Conversation or page reload.
5. **Sensitive Data Scrubbing:** Aadhaar-like 12-digit numbers, Indian mobile numbers, emails, and IFSC codes are redacted (`[REDACTED]`) before search retrieval or optional LLM requests.
6. **Allowlisted Voice Commands Only:** Navigation commands map solely to validated non-admin internal routes, language toggles, or Anthem player controls. No arbitrary JS, external redirects, DB mutations, or RBAC bypasses are permitted.
7. **Echo Prevention & Cleanup:** Microphone listening stops during TTS speech output, pauses the Anthem to prevent audio clash, and releases all `MediaStream` tracks and `AudioContext` instances on stop or navigation away.
8. **Scope Disclaimers:** The assistant is an informational civic companion — never an official government authority, lawyer, or doctor.
