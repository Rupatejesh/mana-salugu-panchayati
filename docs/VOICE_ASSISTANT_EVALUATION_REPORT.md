# Voice Assistant Evaluation Report — SALUGU AI SAHAYAKUDU (Phase 22)

## Automated vs Manual Verification Distinction

| Capability | Verification Method | Actual Status |
| :--- | :--- | :---: |
| Telugu Unicode intent & entity NLP | Vitest (`phase22.nlp.test.js`) | ✅ Verified (`6/6` passed) |
| Indian English NLP & follow-up context | Vitest (`phase22.nlp.test.js`) | ✅ Verified |
| Romanized Telugu (`mana ooru padhakalu`) | Vitest (`phase22.nlp.test.js`) | ✅ Verified |
| Mixed Telugu-English (`te-en`) detection | Vitest (`phase22.nlp.test.js`) | ✅ Verified |
| Safe allowlisted voice navigation (`/map`, `/gram-sabha`, `/schemes`, Anthem) | Vitest + Playwright E2E | ✅ Verified (`admin`/external blocked) |
| Prompt-injection refusal & PII scrubbing | Vitest + Playwright E2E | ✅ Verified |
| RAG citations, abstention & health/legal guards | Vitest + live Atlas E2E | ✅ Verified |
| Gemini provider abstraction & failure fallback | Vitest (mocked HTTP) | ✅ Verified (live API **disabled** by default) |
| STT UI state, push-to-talk, fallback & cleanup | Code review + Playwright UI | ✅ Verified (**manual live mic pending**) |
| **Live Telugu (`te-IN`) microphone accuracy** | Physical Chrome/Android mic | ⏸ **Owner manual test required** |
| **Live English (`en-IN`) microphone accuracy** | Physical Chrome/Android mic | ⏸ **Owner manual test required** |
| TTS honesty when `te-IN` voice pack missing | Playwright mocked empty voice list | ✅ Verified (never fakes Telugu with EN voice) |
| **Live Telugu spoken voice playback quality** | OS/browser with `te-IN` voice pack | ⏸ **Owner manual test required** |
| **Live English spoken voice playback** | Physical speaker test | ⏸ **Owner manual test required** |

## Known Voice Limitations

1. Browser Web Speech API sends audio to browser vendor servers (not guaranteed offline) and works best in Chrome/Edge.
2. Natural Telugu TTS requires a `te-IN` voice pack installed on the visitor's OS/Android device (or a future owner-approved Bhashini / Google Cloud TTS server adapter).
3. True full-duplex streaming conversation is not available without paid streaming audio APIs; SALUGU 360° uses reliable push-to-talk turn-based voice with clean interruption controls.
