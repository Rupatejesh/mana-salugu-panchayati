# NLP Assistant Architecture — SALUGU AI SAHAYAKUDU (Phase 22)

## Overview

**SALUGU AI SAHAYAKUDU (సలుగు AI సహాయకుడు)** is a **hybrid bilingual NLP + RAG** village knowledge companion extending the existing `server/src/modules/ai/` module (no duplicate assistant created).

## Processing Pipeline

1. **Unicode NFC Normalization & PII Scrubbing (`aiSafety.js`):** Normalizes Telugu/English input and redacts Aadhaar-like 12-digit numbers, Indian mobile numbers, emails, and IFSC codes before retrieval or any external LLM call.
2. **Prompt-Injection Defense (`aiSafety.js`):** Rejects attempts to reveal prompts/secrets, mutate records, drop collections, or bypass RBAC (`mode: "safety_refusal"`).
3. **Script & Language Detection (`nlpEngine.js`):** Automatically detects:
   - `te` (Telugu Unicode)
   - `en` (Indian English)
   - `te-en` (Mixed Telugu + English)
   - `roman_te` (Romanized Telugu, e.g., `"mana ooru padhakalu chupinchu"`)
4. **Romanized Telugu Expansion & Spelling Variants (`nlpEngine.js`):** Maps 50+ rural/governance Romanized terms (`padhakalu`, `rythu`, `firyadu`, `hakkulu`, `bhoomi`, `koffee`, `arogyam`, `vidya`, `gram sabha`, `paata`, etc.) to canonical bilingual search terms.
5. **Safe Allowlisted Voice Commands (`voiceCommands.js`):** Matches navigation/UI intents strictly against allowlisted internal routes (`/`, `/gram-sabha`, `/map`, `/schemes`, `/rights`, `/community-media`, `/grievances`, `/development`, `/connect`, `/emergency`), language toggle (`te`/`en`), and Anthem player (`play`/`stop`). Zero arbitrary JS, external URLs, admin routes, or DB mutations.
6. **Intent Classification & Entity Extraction:** Classifies 16 civic/conversational intents (`greeting`, `thanks`, `farewell`, `clarification_needed`, `emergency`, `rights_legal`, `schemes`, `grievance_guide`, `gram_sabha`, `development_finance`, `education_youth`, `agriculture_livelihood`, `health_awareness`, `women_child`, `heritage_culture`, `village_info`, `follow_up`, `knowledge_query`) and extracts Constitution article numbers, laws (`1/70`, `PESA`, `FRA`, `RTI`, `MGNREGA`), emergency codes, and crops.
7. **Stateless Session Context (`≤ 6` turns):** Client passes active-session turns; follow-ups like `"tell me more"` or `"దాని గురించి ఇంకా చెప్పు"` resolve against the previous user turn without persisting raw conversations in MongoDB.
8. **Grounded Public RAG & Optional Gemini Generation (`aiProvider.js`):** Retrieves ONLY eligible public, non-restricted, non-withdrawn records; defaults honestly to `kb_search_only`; calls optional server-side Gemini (`gemini-3.8-flash` default) ONLY when configured, with automatic fallback and abstention when unsupported.
