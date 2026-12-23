import { useCallback, useEffect, useRef, useState } from 'react';

const SPEECH_ERROR_MESSAGES = {
  'not-allowed': {
    en: 'Microphone permission was denied. Please allow microphone access in browser settings or use text input.',
    te: 'మైక్రోఫోన్ అనుమతి నిరాకరించబడింది. బ్రౌజర్ సెట్టింగ్‌లలో అనుమతించండి లేదా టైప్ చేయండి.',
  },
  'no-speech': {
    en: 'No speech detected. Tap the microphone and speak clearly.',
    te: 'మాట వినిపించలేదు. మైక్రోఫోన్ నొక్కి స్పష్టంగా మాట్లాడండి.',
  },
  network: {
    en: 'Speech recognition requires internet connectivity in this browser. Please check your connection or type instead.',
    te: 'ఈ బ్రౌజర్‌లో వాయిస్ రికగ్నిషన్‌కు ఇంటర్నెట్ అవసరం. కనెక్షన్ తనిఖీ చేయండి లేదా టైప్ చేయండి.',
  },
  'audio-capture': {
    en: 'No microphone was detected on this device.',
    te: 'ఈ పరికరంలో మైక్రోఫోన్ కనిపించలేదు.',
  },
};

/**
 * Push-to-talk Web Speech API STT hook (te-IN / en-IN) with real AnalyserNode mic waveform.
 * - Never auto-listens without explicit user activation.
 * - Releases microphone tracks and AudioContext cleanly on stop/unmount.
 * - Note: Chromium browsers process audio on browser vendor cloud servers (not guaranteed offline).
 */
export function useSpeechRecognition({ onFinalResult } = {}) {
  const RecognitionCtor =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const [supported] = useState(Boolean(RecognitionCtor));
  const [listening, setListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [finalTranscript, setFinalTranscript] = useState('');
  const [error, setError] = useState(null);
  const [micLevel, setMicLevel] = useState(0);

  const recRef = useRef(null);
  const streamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const rafRef = useRef(null);

  const stopWaveform = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setMicLevel(0);
  }, []);

  const stop = useCallback(() => {
    try {
      recRef.current?.stop();
    } catch {
      // ignore if already stopped
    }
    recRef.current = null;
    setListening(false);
    stopWaveform();
  }, [stopWaveform]);

  const startWaveform = useCallback(async () => {
    if (!navigator?.mediaDevices?.getUserMedia) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      src.connect(analyser);
      const buf = new Uint8Array(analyser.frequencyBinCount);

      const tick = () => {
        analyser.getByteTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i += 1) {
          const v = (buf[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.min(1, Math.sqrt(sum / buf.length) * 3.5);
        setMicLevel(rms);
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      // SpeechRecognition may still run or surface permission error directly.
    }
  }, []);

  const start = useCallback(
    (langCode = 'te-IN') => {
      setError(null);
      setInterimTranscript('');
      setFinalTranscript('');

      if (!RecognitionCtor) {
        setError({
          code: 'unsupported',
          en: 'Speech recognition is not supported in this browser. Please use Chrome/Edge or type your question.',
          te: 'ఈ బ్రౌజర్‌లో వాయిస్ గుర్తింపు అందుబాటులో లేదు. దయచేసి Chrome/Edge వాడండి లేదా టైప్ చేయండి.',
        });
        return;
      }

      stop();
      try {
        const rec = new RecognitionCtor();
        rec.lang = langCode;
        rec.interimResults = true;
        rec.continuous = false;
        rec.maxAlternatives = 1;

        rec.onstart = () => {
          setListening(true);
          startWaveform();
        };

        rec.onresult = (event) => {
          let interim = '';
          let finalText = '';
          for (let i = event.resultIndex; i < event.results.length; i += 1) {
            const chunk = event.results[i][0]?.transcript || '';
            if (event.results[i].isFinal) finalText += chunk;
            else interim += chunk;
          }
          setInterimTranscript(interim.trim());
          if (finalText.trim()) {
            const cleaned = finalText.trim();
            setFinalTranscript(cleaned);
            setInterimTranscript('');
            onFinalResult?.(cleaned);
          }
        };

        rec.onerror = (event) => {
          const code = event?.error || 'unknown';
          if (code !== 'aborted') {
            setError({
              code,
              ...(SPEECH_ERROR_MESSAGES[code] || {
                en: 'Voice recognition error occurred. Please try again or type.',
                te: 'వాయిస్ గుర్తింపులో లోపం వచ్చింది. మళ్లీ ప్రయత్నించండి లేదా టైప్ చేయండి.',
              }),
            });
          }
          setListening(false);
          stopWaveform();
        };

        rec.onend = () => {
          setListening(false);
          stopWaveform();
        };

        recRef.current = rec;
        rec.start();
      } catch {
        setListening(false);
        stopWaveform();
        setError({
          code: 'start_failed',
          en: 'Could not start microphone listening.',
          te: 'మైక్రోఫోన్ ప్రారంభించడం సాధ్యం కాలేదు.',
        });
      }
    },
    [RecognitionCtor, onFinalResult, startWaveform, stop, stopWaveform]
  );

  useEffect(() => () => stop(), [stop]);

  return {
    supported,
    listening,
    interimTranscript,
    finalTranscript,
    error,
    micLevel,
    start,
    stop,
    clearError: () => setError(null),
  };
}
