# Cinematic Grand Launch Guide — SALUGU 360° (Phase 21)

## Visual Choreography (~10 Seconds, Immediately Skippable)

Implemented in `client/src/components/GrandLaunchWelcome.jsx` + keyframes in `client/src/index.css`:

1. **Realistic Eastern Ghats Village Dawn Scene** (`client/public/images/launch/eastern-ghats-village-dawn.webp` — `231 KB`, with `.jpg` fallback):
   - Misty Eastern Ghats mountain ridges & coffee-terraced slopes
   - Giant ancient banyan tree with aerial roots & golden sunbeams
   - Traditional wooden-pillared village **Savidi** and circular stone **Rachabanda** gathering platform
   - Natural earthen gravel village road & terracotta-tiled rural homes
   - Serene village pond on the left (villagers carrying water at a respectful distance) & rural hand pump on the right
   - Elders, women, men, and children naturally gathered in peaceful morning shade
2. **Multi-Layer Atmospheric Motion** (GPU-composited `transform`/`opacity` only):
   - Gentle 12s Ken Burns cinema pan
   - Golden volumetric sunrise ray pulse
   - Drifting silver-gold morning mist layer
   - Gliding flock of birds SVG across the dawn sky
   - Falling gulmohar & marigold flower petals
   - Subtle golden shimmer particles
3. **Original Circular Brand Reveal & Title Hierarchy**:
   - Animated circular **SALUGU 360°** logo reveal (`/brand/salugu-logo-primary.svg`)
   - **మన సలుగు పంచాయతీ**
   - **SALUGU 360°**
   - **మన ఊరు • మన మూలాలు • మన భవిష్యత్తు**
   - **Every Home. Every Voice. Every Dream.**
4. **Controls & Accessibility**:
   - Bilingual **Enter Village / గ్రామంలోకి ప్రవేశించండి** button
   - Immediate **Skip Intro / వదిలివేయండి** button + `Escape` key
   - **Low Data Mode / తక్కువ డేటా మోడ్** toggle (auto-detects `navigator.connection.saveData`)
   - **Zero forced audio autoplay** — **Mana Salugu Anthem** opens only when explicitly clicked
   - Full `prefers-reduced-motion` static fallback (no Ken Burns, petals, mist, birds, or particles)
   - Replayable anytime via the **Watch Intro / Replay Intro** buttons (`salugu360:replay-launch` event)

## Ethical Labeling Policy

Every cinematic backdrop in `client/public/images/launch/` is explicitly labeled as:

> _"Artistic cinematic visualization inspired by the Eastern Ghats — not an actual photograph of Salugu residents."_

Authentic owner-provided village photographs belong **exclusively** in `client/public/images/authentic/`.
