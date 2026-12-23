# Speech-to-Text (STT) Setup Guide & Evaluation

## Active Low-Cost Option: Browser Web Speech API (`te-IN` / `en-IN`)

Implemented in `client/src/hooks/useSpeechRecognition.js`.

| Aspect | Verified Status |
| :--- | :--- |
| Telugu (`te-IN`) support | Supported in **Google Chrome / Chromium Edge** |
| Indian English (`en-IN`) support | Supported in Chrome / Edge / Safari (varies) |
| Offline / local processing? | **No — NOT guaranteed offline.** Chrome streams speech audio to Google's cloud speech servers for transcription. |
| Firefox / unsupported browsers | Graceful fallback notice + full text input |
| Cost | Free (browser-provided) |
| Microphone consent | Explicit push-to-talk only; tracks released on stop/unmount |

## Optional Server-Side Adapters (Evaluated — NOT Activated)

| Provider | Telugu Support | Pricing / Limits (Verified) | Notes |
| :--- | :--- | :--- | :--- |
| **BHASHINI (MeitY, India)** | Strong Indian-language ASR (`te`) | Free for **PoC / evaluation / govt research**; paid enterprise onboarding for high-volume commercial production | Register at `bhashini.gov.in` (ULCA pipeline) |
| **Google Cloud Speech-to-Text** | Strong `te-IN` & `en-IN` | Metered paid API after free monthly minutes | Requires owner-approved billing + service credentials |
| **Gemini Audio Input** | Multimodal audio understanding | Token-based pricing (free tier rate-limited; data used to improve models on free tier) | Server-side only; disclose external processing |

> **Manual Verification Needed:** Automated Playwright tests mock browser speech events cleanly; **real Telugu (`te-IN`) & English (`en-IN`) microphone accuracy must be tested manually by the owner on Chrome/Android with a live microphone.**
