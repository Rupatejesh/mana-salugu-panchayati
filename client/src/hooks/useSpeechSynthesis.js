import { useCallback, useEffect, useState } from 'react';

/**
 * Browser SpeechSynthesis TTS hook with strict Telugu / Indian English voice honesty.
 * - NEVER uses an English voice to misrepresent Telugu speech output!
 * - Detects OS/browser `te-IN`/`te` and `en-IN`/`en` voices dynamically.
 * - Exposes rate, pause, resume, stop, replay, and explicit teluguVoiceMissing status.
 */
export function useSpeechSynthesis() {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [voices, setVoices] = useState([]);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [rate, setRate] = useState(0.95);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState('');
  const [teluguVoiceMissing, setTeluguVoiceMissing] = useState(false);
  const [lastSpokenText, setLastSpokenText] = useState('');
  const [lastSpokenLang, setLastSpokenLang] = useState('te');

  useEffect(() => {
    if (!supported) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices() || [];
      setVoices(list);
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
      window.speechSynthesis.cancel();
    };
  }, [supported]);

  const teluguVoices = voices.filter((v) => /^te(-|_|$)/i.test(v.lang));
  const englishVoices = voices.filter((v) => /^en(-|_|$)/i.test(v.lang));
  const preferredEnglishVoice =
    englishVoices.find((v) => /^en-IN/i.test(v.lang)) || englishVoices[0] || null;

  const stop = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
    setPaused(false);
  }, [supported]);

  const speak = useCallback(
    (text, lang = 'en') => {
      if (!supported || !text?.trim()) return false;
      stop();
      setLastSpokenText(text);
      setLastSpokenLang(lang);

      const isTe = lang === 'te' || /[\u0C00-\u0C7F]/.test(text);
      let chosenVoice = null;

      if (selectedVoiceURI) {
        chosenVoice = voices.find((v) => v.voiceURI === selectedVoiceURI) || null;
      }

      if (isTe) {
        const teMatch =
          chosenVoice && /^te(-|_|$)/i.test(chosenVoice.lang)
            ? chosenVoice
            : teluguVoices[0] || null;
        if (!teMatch) {
          // Strict honesty: NEVER speak Telugu text through an English voice!
          setTeluguVoiceMissing(true);
          setSpeaking(false);
          return false;
        }
        setTeluguVoiceMissing(false);
        chosenVoice = teMatch;
      } else {
        setTeluguVoiceMissing(false);
        if (!chosenVoice || !/^en(-|_|$)/i.test(chosenVoice.lang)) {
          chosenVoice = preferredEnglishVoice;
        }
      }

      const utt = new SpeechSynthesisUtterance(text);
      utt.lang = isTe ? 'te-IN' : 'en-IN';
      if (chosenVoice) utt.voice = chosenVoice;
      utt.rate = Math.max(0.7, Math.min(1.4, rate));
      utt.onstart = () => {
        setSpeaking(true);
        setPaused(false);
      };
      utt.onend = () => {
        setSpeaking(false);
        setPaused(false);
      };
      utt.onerror = () => {
        setSpeaking(false);
        setPaused(false);
      };

      window.speechSynthesis.speak(utt);
      return true;
    },
    [preferredEnglishVoice, rate, selectedVoiceURI, stop, supported, teluguVoices, voices]
  );

  const pause = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.pause();
    setPaused(true);
  }, [supported]);

  const resume = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.resume();
    setPaused(false);
  }, [supported]);

  const replay = useCallback(() => {
    if (!lastSpokenText) return false;
    return speak(lastSpokenText, lastSpokenLang);
  }, [lastSpokenLang, lastSpokenText, speak]);

  return {
    supported,
    speaking,
    paused,
    rate,
    setRate,
    teluguVoices,
    englishVoices,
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
