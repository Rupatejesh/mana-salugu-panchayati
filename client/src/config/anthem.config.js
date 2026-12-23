/**
 * Official Mana Salugu Anthem configuration.
 *
 * STRICT RIGHTS & TRUTH POLICY:
 * - Zero placeholder music, unauthorized audio, fictional lyrics, or invented credits.
 * - Autoplay is permanently disabled; playback starts ONLY when a visitor clicks Play.
 * - When you are ready to publish your authorized Telugu AI-generated song, set:
 *     audioUrl: '/audio/mana-salugu-anthem.mp3'    (placed in client/public/audio/)
 *     artworkUrl: '/images/mana-salugu-cover.webp' (placed in client/public/images/; .jpg/.png also supported)
 *     audioConfigured: true
 *     rightsConfirmed: true
 */
export const OFFICIAL_ANTHEM = {
  id: 'mana-salugu-official-anthem',
  audioConfigured: false,
  rightsConfirmed: false,
  title: {
    en: 'Mana Salugu — Official Anthem',
    te: 'మన సలుగు — అధికారిక గీతం',
  },
  subtitle: {
    en: 'Every Home. Every Voice. Every Dream.',
    te: 'ప్రతి ఇల్లు. ప్రతి గొంతు. ప్రతి కల.',
  },
  audioUrl: null,
  artworkUrl: null,
  lyrics: {
    te: [],
    en: [],
  },
  credits: null,
  rightsNote: {
    en: 'Awaiting owner-provided authorized Telugu song, lyrics, English translation, and album artwork. Only rights-cleared media will be published here.',
    te: 'యజమాని అందించే అధికారిక తెలుగు గీతం, సాహిత్యం, ఆంగ్ల అనువాదం మరియు కవర్ చిత్రం కోసం వేచి ఉంది. హక్కులు గల మీడియా మాత్రమే ప్రచురించబడుతుంది.',
  },
};
