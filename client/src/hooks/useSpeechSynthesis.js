import { useCallback, useEffect, useRef, useState } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

/**
 * Splits mixed Telugu / English text into ordered segments for hybrid playback:
 * - Pure Telugu (or Telugu with tiny acronyms like "AI", "1/70", "PESA") -> single Piper segment
 * - Pure English -> single browser SpeechSynthesis segment
 * - Mixed multi-clause text -> sequential Telugu (Piper) + English (browser) segments
 */
export function splitSpeechSegments(rawText) {
  const clean = String(rawText || '')
    .replace(/https?:\/\/\S+/gi, ' ')
    .replace(/[*_`#>~]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return [];
  const hasTe = /[\u0C00-\u0C7F]/.test(clean);
  const hasLongEn = /[A-Za-z]{3,}(?:\s+[A-Za-z]{2,}){2,}/.test(clean);
  if (hasTe && !hasLongEn) return [{ lang: 'te', text: clean }];
  if (!hasTe) return [{ lang: 'en', text: clean }];

  return clean
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((part) => {
      const teCount = (part.match(/[\u0C00-\u0C7F]/g) || []).length;
      const enCount = (part.match(/[A-Za-z]/g) || []).length;
      return { lang: teCount >= enCount * 0.4 ? 'te' : 'en', text: part };
    });
}

/**
 * Hybrid TTS hook combining:
 * 1. Optional local offline Piper Telugu TTS (`/api/v1/ai/tts/synthesize`, 0 Gemini quota)
 *    with male (`venkatesh`) & female (`padmavathi`) voice selection.
 * 2. Browser SpeechSynthesis for English (`en-IN` -> `en-US` -> `en-GB` -> `en-*`)
 *    and fallback Telugu browser voice if one is installed.
 * - NEVER uses an English voice to misrepresent Telugu speech output!
 */
export function useSpeechSynthesis() {
  const browserSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [voices, setVoices] = useState([]);
  const [piperStatus, setPiperStatus] = useState({ available: false, voices: [] });
  const [piperVoiceId, setPiperVoiceId] = useState('padmavathi');
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [rate, setRate] = useState(0.95);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState('');
  const [teluguVoiceMissing, setTeluguVoiceMissing] = useState(false);
  const [error, setError] = useState(null);
  const [lastSpokenText, setLastSpokenText] = useState('');
  const [lastSpokenLang, setLastSpokenLang] = useState('te');

  const audioRef = useRef(null);
  const blobUrlRef = useRef(null);
  const cancelSeqRef = useRef(false);

  const revokeBlob = useCallback(() => {
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE_URL}/ai/tts/status`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (active && j?.data) setPiperStatus(j.data);
      })
      .catch(() => {
        // Silent graceful fallback when backend/Piper is offline
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!browserSupported) return;
    const loadVoices = () => setVoices(window.speechSynthesis.getVoices() || []);
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    const t1 = setTimeout(loadVoices, 600);
    const t2 = setTimeout(loadVoices, 1800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      cancelSeqRef.current = true;
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
      window.speechSynthesis.cancel();
      audioRef.current?.pause();
      revokeBlob();
    };
  }, [browserSupported, revokeBlob]);

  const teluguVoices = voices.filter((v) => /^te(-|_|$)/i.test(v.lang));
  const englishVoices = voices.filter((v) => /^en(-|_|$)/i.test(v.lang));
  const preferredEnglishVoice =
    englishVoices.find((v) => /^en-IN/i.test(v.lang)) ||
    englishVoices.find((v) => /^en-US/i.test(v.lang)) ||
    englishVoices.find((v) => /^en-GB/i.test(v.lang)) ||
    englishVoices[0] ||
    null;

  const hasTeluguVoice = Boolean(piperStatus?.available) || teluguVoices.length > 0;
  const supported = browserSupported || Boolean(piperStatus?.available);

  const stop = useCallback(() => {
    cancelSeqRef.current = true;
    if (browserSupported) window.speechSynthesis.cancel();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setSpeaking(false);
    setPaused(false);
  }, [browserSupported]);

  const playBrowserChunk = useCallback(
    (chunkText, isTe) =>
      new Promise((resolve) => {
        if (!browserSupported || cancelSeqRef.current || muted) {
          resolve(false);
          return;
        }
        let chosenVoice = selectedVoiceURI
          ? voices.find((v) => v.voiceURI === selectedVoiceURI) || null
          : null;

        if (isTe) {
          const teMatch =
            chosenVoice && /^te(-|_|$)/i.test(chosenVoice.lang)
              ? chosenVoice
              : teluguVoices[0] || null;
          if (!teMatch) {
            setTeluguVoiceMissing(true);
            setError('No Telugu (te-IN) voice is available in this browser or backend.');
            resolve(false);
            return;
          }
          chosenVoice = teMatch;
        } else if (!chosenVoice || !/^en(-|_|$)/i.test(chosenVoice.lang)) {
          chosenVoice = preferredEnglishVoice;
        }

        const utt = new SpeechSynthesisUtterance(chunkText);
        utt.lang = isTe ? chosenVoice?.lang || 'te-IN' : chosenVoice?.lang || 'en-US';
        if (chosenVoice) utt.voice = chosenVoice;
        utt.rate = Math.max(0.7, Math.min(1.4, rate));
        utt.onstart = () => {
          setSpeaking(true);
          setPaused(false);
        };
        utt.onend = () => resolve(true);
        utt.onerror = (event) => {
          if (event?.error && event.error !== 'interrupted' && event.error !== 'canceled') {
            setError(`Speech playback error: ${event.error}`);
          }
          resolve(false);
        };
        window.speechSynthesis.speak(utt);
      }),
    [browserSupported, muted, preferredEnglishVoice, rate, selectedVoiceURI, teluguVoices, voices]
  );

  const playPiperChunk = useCallback(
    async (chunkText) => {
      if (cancelSeqRef.current || muted) return false;
      const res = await fetch(`${API_BASE_URL}/ai/tts/synthesize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: chunkText.slice(0, 600),
          voice: piperVoiceId,
          speed: Math.max(0.7, Math.min(1.4, rate)),
        }),
      });
      if (!res.ok) return false;
      const blob = await res.blob();
      if (cancelSeqRef.current || muted) return false;
      revokeBlob();
      const url = URL.createObjectURL(blob);
      blobUrlRef.current = url;
      const audio = audioRef.current || new Audio();
      audioRef.current = audio;
      audio.src = url;
      audio.muted = muted;

      return new Promise((resolve) => {
        audio.onplaying = () => {
          setSpeaking(true);
          setPaused(false);
          setTeluguVoiceMissing(false);
        };
        audio.onended = () => resolve(true);
        audio.onerror = () => {
          setError('Telugu audio playback failed.');
          resolve(false);
        };
        audio.play().catch(() => {
          setError('Autoplay blocked — click Play/Replay to hear the generated Telugu audio.');
          resolve(false);
        });
      });
    },
    [muted, piperVoiceId, rate, revokeBlob]
  );

  const speak = useCallback(
    (text, lang = 'auto') => {
      if (!supported || !text?.trim() || muted) return false;
      stop();
      cancelSeqRef.current = false;
      setError(null);
      setLastSpokenText(text);
      setLastSpokenLang(lang);

      const segments =
        lang === 'te'
          ? [{ lang: 'te', text: text.slice(0, 600) }]
          : lang === 'en'
            ? [{ lang: 'en', text }]
            : splitSpeechSegments(text);

      (async () => {
        let playedAny = false;
        for (const seg of segments) {
          if (cancelSeqRef.current || muted) break;
          if (seg.lang === 'te') {
            if (piperStatus?.available) {
              const ok = await playPiperChunk(seg.text);
              if (ok) {
                playedAny = true;
                continue;
              }
            }
            const browserOk = await playBrowserChunk(seg.text, true);
            if (browserOk) playedAny = true;
          } else {
            const ok = await playBrowserChunk(seg.text, false);
            if (ok) playedAny = true;
          }
        }
        if (!cancelSeqRef.current) {
          setSpeaking(false);
          setPaused(false);
        }
        return playedAny;
      })();

      return true;
    },
    [muted, piperStatus?.available, playBrowserChunk, playPiperChunk, stop, supported]
  );

  const pause = useCallback(() => {
    if (browserSupported) window.speechSynthesis.pause();
    audioRef.current?.pause();
    setPaused(true);
  }, [browserSupported]);

  const resume = useCallback(() => {
    if (browserSupported) window.speechSynthesis.resume();
    if (audioRef.current?.src && audioRef.current.paused) {
      audioRef.current.play().catch(() => {});
    }
    setPaused(false);
  }, [browserSupported]);

  const replay = useCallback(() => {
    if (!lastSpokenText) return false;
    return speak(lastSpokenText, lastSpokenLang);
  }, [lastSpokenLang, lastSpokenText, speak]);

  return {
    supported,
    speaking,
    paused,
    muted,
    setMuted,
    rate,
    setRate,
    error,
    allVoices: voices,
    teluguVoices,
    englishVoices,
    preferredEnglishVoice,
    hasTeluguVoice,
    piperStatus,
    piperVoiceId,
    setPiperVoiceId,
    selectedVoiceURI,
    setSelectedVoiceURI,
    teluguVoiceMissing,
    lastSpokenText,
    speak,
    pause,
    resume,
    stop,
    replay,
  };
}
