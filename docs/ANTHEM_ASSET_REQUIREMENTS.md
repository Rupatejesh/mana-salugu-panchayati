# Official Mana Salugu Anthem — Asset Requirements (`KI-12`)

> **Status:** Folders & player architecture are **READY** (`client/public/audio/` and `client/public/images/`). Zero placeholder audio or fake artwork has been added.

When your authorized Telugu AI-generated song is ready, place/provide these exact assets:

| Asset                       | Accepted Format                          | Exact Filename & Folder                             | Recommended Spec                                                                        |
| :-------------------------- | :--------------------------------------- | :-------------------------------------------------- | :-------------------------------------------------------------------------------------- |
| Audio track                 | `.mp3` (recommended) or `.wav`           | `client/public/audio/mana-salugu-anthem.mp3`        | `128–192 kbps` MP3, `44.1 kHz`, `≤ 20 MB` (`≤ 8 MB` ideal for rural 3G/4G)              |
| Album artwork               | `.webp` (recommended), `.jpg`, or `.png` | `client/public/images/mana-salugu-cover.webp`       | Square `800×800 px`–`1200×1200 px`, `≤ 5 MB` (`≤ 300 KB` WebP ideal, EXIF GPS stripped) |
| Telugu lyrics               | UTF-8 string array                       | `lyrics.te` in `client/src/config/anthem.config.js` | Ordered line-by-line verses (use `""` for stanza breaks if desired)                     |
| English translation         | UTF-8 string array                       | `lyrics.en` in `client/src/config/anthem.config.js` | Matching line-by-line English translation                                               |
| Artist & production credits | Plain text                               | `credits` in `client/src/config/anthem.config.js`   | Lyricist, vocalist, music/AI tool name, producer, release year                          |
| Usage rights confirmation   | Boolean + note                           | `rightsConfirmed: true` & `rightsNote`              | Explicit confirmation that you hold rights to publish the audio, lyrics, and artwork    |

> **Autoplay Rule:** Playback starts **only** after explicit visitor interaction (clicking Play). Zero unrelated placeholder music will ever be inserted.
