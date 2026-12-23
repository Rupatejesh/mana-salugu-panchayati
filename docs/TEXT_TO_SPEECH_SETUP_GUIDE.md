# Text-to-Speech (TTS) Setup Guide & Evaluation

## Active Low-Cost Option: Browser `SpeechSynthesis`

Implemented in `client/src/hooks/useSpeechSynthesis.js`.

- **Indian English (`en-IN`):** Prioritizes `en-IN` voices, then standard `en` voices.
- **Telugu (`te-IN` / `te`):** Searches ONLY genuine Telugu voices (`/^te(-|_|$)/i`).
- **Strict Honesty Rule:** If no Telugu voice pack is installed on the user's OS/browser, `teluguVoiceMissing` becomes `true`, audio playback is **skipped**, and a clear bilingual text fallback notice is shown. **An English voice is NEVER used to misrepresent Telugu speech.**
- **Controls:** Speech speed slider (`0.75×`–`1.35×`), voice selector, Pause, Resume, Stop Speaking, Replay Last, and optional **Voice Reply** toggle.

## How to Enable Telugu Voice on Windows / Android (Optional)

- **Windows 11/10:** Settings → Time & language → Speech → Add voices → Telugu (India) if available on your build.
- **Android Chrome:** Settings → Accessibility → Text-to-speech output → Google Speech Services → Install voice data → Telugu (India).

## Optional High-Quality Cloud TTS Providers (Evaluated — NOT Activated)

- **BHASHINI TTS (`te`):** Free for PoC/non-commercial evaluation; commercial high-volume requires approval.
- **Google Cloud Text-to-Speech (`te-IN` WaveNet/Neural2):** High naturalness; metered paid billing requiring explicit owner approval.

> **Manual Verification Needed:** Actual spoken Telugu voice quality depends on the visitor's OS/browser voice pack and should be manually verified by the owner before claiming natural Telugu audio playback.
