# Official Mana Salugu Anthem Integration Guide (`KI-12`)

> **Status:** Player, persistent dock, lyrics drawer, visualizer, and Admin config are **COMPLETE** — awaiting owner-provided rights-cleared Telugu AI-generated song, lyrics, English translation, artwork, credits, and usage rights confirmation. **Autoplay is permanently disabled.**

## Option A — Static Rights-Cleared Assets (Recommended for Grand Reveal)

1. Place your rights-cleared audio file (`.mp3` recommended, `≤ 20 MB`) at:
   `client/public/audio/mana-salugu-anthem.mp3`
2. Place your rights-cleared album artwork (`.webp` recommended; `.jpg`/`.png` also accepted, `≤ 5 MB`, EXIF GPS stripped) at:
   `client/public/images/mana-salugu-cover.webp`
3. Update `client/src/config/anthem.config.js` using this exact structure:

```js
export const OFFICIAL_ANTHEM = {
  id: 'mana-salugu-official-anthem',
  audioConfigured: true,
  rightsConfirmed: true,
  title: {
    en: 'Mana Salugu — Official Anthem',
    te: 'మన సలుగు — అధికారిక గీతం',
  },
  subtitle: {
    en: 'Every Home. Every Voice. Every Dream.',
    te: 'ప్రతి ఇల్లు. ప్రతి గొంతు. ప్రతి కల.',
  },
  audioUrl: '/audio/mana-salugu-anthem.mp3',
  artworkUrl: '/images/mana-salugu-cover.webp',
  lyrics: {
    te: ['<Telugu line 1>', '<Telugu line 2>'],
    en: ['<English line 1>', '<English line 2>'],
  },
  credits: 'Lyrics: <Name> · Vocals/Music: <Name / AI tool> · Produced by: <Name>',
  rightsNote: {
    en: '<Usage rights / license statement>',
    te: '<వినియోగ హక్కులు / లైసెన్స్ ప్రకటన>',
  },
};
```

4. Run verification before the local **Grand Reveal**:
   - Play/pause, seek bar, volume, mute/unmute, repeat mode, and Telugu/English lyrics drawer
   - Persistent playback across internal React Router page navigation
   - Mobile (`360px`–`390px`), tablet, and desktop controls & visualizer
   - Reduced-motion preference (`prefers-reduced-motion` disables pulse animation)
   - Production Vite build (`npm --prefix client run build`) & Lighthouse performance check

## Option B — Admin Console Config (`PATCH /api/v1/admin/anthem`)

Authorized `super_admin` (`settings:manage`) may update metadata, rights confirmation, and `draft`/`published` state via `/admin` → **Anthem & Launch**. The backend enforces:

- `audioUrl` must start with `/audio/` or be a safe public HTTPS URL (SSRF-checked)
- `artworkUrl` must start with `/images/` or be a safe public HTTPS URL
- `audioConfigured: true` requires **both** `audioUrl` and `rightsConfirmed: true`
- `autoplayAllowed` is permanently locked to `false` server-side
