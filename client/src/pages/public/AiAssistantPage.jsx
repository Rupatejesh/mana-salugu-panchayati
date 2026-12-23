import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle,
  Bot,
  Check,
  Copy,
  ExternalLink,
  Mic,
  MicOff,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { askSaluguAi, fetchAiStatus } from '../../api/apiClient';
import { useAccessibility } from '../../context/useAccessibility';
import { useAnthem } from '../../context/useAnthem';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusPill } from '../../components/StatusPill';

const ALLOWED_CLIENT_ROUTES = new Set([
  '/',
  '/gram-sabha',
  '/map',
  '/schemes',
  '/rights',
  '/community-media',
  '/grievances',
  '/development',
  '/connect',
  '/emergency',
]);

const VOICE_STATE_LABELS = {
  idle: { en: 'Ready', te: 'సిద్ధం' },
  listening: { en: 'Listening…', te: 'వింటున్నాను…' },
  transcribing: { en: 'Transcribing…', te: 'లిప్యంతరీకరణ…' },
  understanding: { en: 'Understanding…', te: 'అర్థం చేసుకుంటున్నాను…' },
  retrieving: { en: 'Retrieving Verified Info…', te: 'సమాచారం వెతుకుతున్నాను…' },
  thinking: { en: 'Preparing Reply…', te: 'సమాధానం సిద్ధం…' },
  speaking: { en: 'Speaking…', te: 'చదువుతున్నాను…' },
  paused: { en: 'Paused', te: 'తాత్కాలికంగా ఆగింది' },
  error: { en: 'Voice Error', te: 'వాయిస్ లోపం' },
};

export function AiAssistantPage() {
  const { i18n, t } = useTranslation();
  const navigate = useNavigate();
  const isTe = i18n.language === 'te';
  const { reduceMotion, lowBandwidth } = useAccessibility();
  const { openDrawer, pausePlayback } = useAnthem();

  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [langMode, setLangMode] = useState('auto'); // auto | te | en | mixed
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [darkCard, setDarkCard] = useState(false);
  const [voicePhase, setVoicePhase] = useState('idle');
  const [copiedIdx, setCopiedIdx] = useState(-1);
  const [lastNavNotice, setLastNavNotice] = useState('');
  const chatEndRef = useRef(null);

  const statusQ = useQuery({ queryKey: ['ai-status'], queryFn: fetchAiStatus });
  const tts = useSpeechSynthesis();

  const executeSafeVoiceCommand = useCallback(
    (cmd) => {
      if (!cmd) return;
      if (cmd.type === 'navigate' && ALLOWED_CLIENT_ROUTES.has(cmd.target)) {
        setLastNavNotice(
          isTe
            ? `సురక్షితంగా "${cmd.label.te}" పేజీకి వెళ్తున్నాను…`
            : `Navigating safely to "${cmd.label.en}"…`
        );
        setTimeout(() => navigate(cmd.target), 650);
      } else if (cmd.type === 'language' && (cmd.target === 'te' || cmd.target === 'en')) {
        i18n.changeLanguage(cmd.target);
      } else if (cmd.type === 'anthem') {
        if (cmd.target === 'play') openDrawer();
        if (cmd.target === 'stop') pausePlayback();
      }
    },
    [i18n, isTe, navigate, openDrawer, pausePlayback]
  );

  const askMutation = useMutation({
    mutationFn: ({ q, history }) => askSaluguAi(q, langMode, history),
    onMutate: () => {
      setVoicePhase('understanding');
      setTimeout(() => setVoicePhase((p) => (p === 'understanding' ? 'retrieving' : p)), 250);
      setTimeout(() => setVoicePhase((p) => (p === 'retrieving' ? 'thinking' : p)), 550);
    },
    onSuccess: (data, { q }) => {
      setMessages((prev) => [...prev, { role: 'user', text: q }, { role: 'assistant', ...data }]);
      setQuestion('');

      if (data.voiceCommand) {
        executeSafeVoiceCommand(data.voiceCommand);
      }

      if (autoSpeak && data.answer) {
        // Stop mic before speaking to prevent echo loop!
        pausePlayback();
        const spoke = tts.speak(data.answer, data.nlp?.responseLang || (isTe ? 'te' : 'en'));
        setVoicePhase(spoke ? 'speaking' : 'idle');
      } else {
        setVoicePhase('idle');
      }
    },
    onError: () => {
      setVoicePhase('error');
    },
  });

  const handleFinalTranscript = useCallback((transcript) => {
    setQuestion(transcript);
    setVoicePhase('idle');
  }, []);

  const stt = useSpeechRecognition({ onFinalResult: handleFinalTranscript });

  useEffect(() => {
    if (stt.listening) setVoicePhase('listening');
    else if (stt.interimTranscript) setVoicePhase('transcribing');
    else if (stt.error) setVoicePhase('error');
    else if (tts.speaking && !tts.paused) setVoicePhase('speaking');
    else if (tts.paused) setVoicePhase('paused');
    else if (!askMutation.isPending) setVoicePhase('idle');
  }, [
    stt.listening,
    stt.interimTranscript,
    stt.error,
    tts.speaking,
    tts.paused,
    askMutation.isPending,
  ]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [messages, reduceMotion]);

  const handleAsk = (rawText) => {
    const trimmed = String(rawText || '').trim();
    if (trimmed.length < 2 || askMutation.isPending) return;
    stt.stop();
    tts.stop();
    const recentHistory = messages.slice(-6).map((m) => ({
      role: m.role,
      text: String(m.role === 'user' ? m.text : m.answer || '').slice(0, 400),
    }));
    askMutation.mutate({ q: trimmed, history: recentHistory });
  };

  const toggleMic = () => {
    if (stt.listening) {
      stt.stop();
      setVoicePhase('idle');
      return;
    }
    // Audio coordination: pause anthem & interrupt any ongoing speech!
    tts.stop();
    pausePlayback();
    stt.clearError();
    const sttLocale =
      langMode === 'en' ? 'en-IN' : langMode === 'te' ? 'te-IN' : isTe ? 'te-IN' : 'en-IN';
    stt.start(sttLocale);
  };

  const copyText = async (txt, idx) => {
    try {
      await navigator.clipboard.writeText(txt);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(-1), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  const staticMotion = reduceMotion || lowBandwidth;
  const orbScale = staticMotion || !stt.listening ? 1 : 1 + Math.min(0.28, stt.micLevel * 0.35);
  const stateLabel = isTe
    ? VOICE_STATE_LABELS[voicePhase]?.te || VOICE_STATE_LABELS.idle.te
    : VOICE_STATE_LABELS[voicePhase]?.en || VOICE_STATE_LABELS.idle.en;

  const status = statusQ.data;
  const availableVoices = useMemo(() => {
    const te = tts.teluguVoices.map((v) => ({ label: `TE · ${v.name}`, uri: v.voiceURI }));
    const en = tts.englishVoices
      .slice(0, 8)
      .map((v) => ({ label: `EN · ${v.name}`, uri: v.voiceURI }));
    return [...te, ...en];
  }, [tts.teluguVoices, tts.englishVoices]);

  return (
    <div className={darkCard ? 'bg-forest-950 text-ivory-50' : ''}>
      <PageHeader
        title={isTe ? 'సలుగు AI సహాయకుడు' : 'SALUGU AI SAHAYAKUDU'}
        subtitle={
          isTe
            ? 'మన గ్రామ సమాచార సహాయకుడు — తెలుగు, ఇంగ్లీష్ & మిశ్రమ భాషలో వాయిస్ మరియు చాట్'
            : 'Your Village Knowledge Companion — Telugu, Indian English, mixed-language & voice-enabled'
        }
        breadcrumb={isTe ? 'AI సహాయకుడు' : 'AI Assistant'}
      />

      <div className="mx-auto max-w-4xl space-y-5 px-4 py-8 sm:px-6">
        {/* Status, Mode & Theme Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold-600/30 bg-gold-100/45 p-4 text-xs text-ink-900">
          <div className="space-y-1">
            <p className="inline-flex items-center gap-1.5 font-bold text-forest-900">
              <ShieldCheck className="h-4 w-4 text-gold-700" aria-hidden="true" />
              {t('ai.disclaimerTitle')}
            </p>
            <p className="text-ink-700">
              {isTe
                ? 'మైక్రోఫోన్ మీ స్పష్టమైన అనుమతి తర్వాత మాత్రమే ఆన్ అవుతుంది. ఆడియో రికార్డు చేయబడదు. బ్రౌజర్ వాయిస్ గుర్తింపు ఇంటర్నెట్/బ్రౌజర్ సర్వర్‌ను ఉపయోగించవచ్చు.'
                : 'Microphone activates only on tap — zero raw audio stored by SALUGU 360°. Browser Web Speech API may route audio through vendor servers.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-forest-900 px-3 py-1 text-[11px] font-bold text-gold-100">
              {status?.mode === 'gemini_enabled'
                ? `Gemini RAG (${status.model})`
                : t('ai.kbOnlyBadge')}
            </span>
            <button
              type="button"
              onClick={() => setDarkCard((d) => !d)}
              aria-label="Toggle assistant theme"
              className="inline-flex items-center gap-1 rounded-full border border-forest-900/25 bg-surface px-2.5 py-1 text-[11px] font-semibold text-forest-900"
            >
              {darkCard ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span>{darkCard ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>

        {/* Interactive Voice Orb & Controls */}
        <section
          aria-label={isTe ? 'వాయిస్ నియంత్రణలు' : 'Voice controls'}
          className="flex flex-col items-center gap-4 rounded-3xl border border-sand-200 bg-gradient-to-br from-forest-950 via-forest-900 to-forest-800 p-6 text-ivory-50 shadow-card sm:flex-row sm:justify-between"
        >
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={toggleMic}
              aria-label={
                stt.listening
                  ? isTe
                    ? 'వినిపించడం ఆపు'
                    : 'Stop listening'
                  : isTe
                    ? 'మాట్లాడటానికి నొక్కండి'
                    : 'Start voice input'
              }
              style={{ transform: `scale(${orbScale})` }}
              className={`relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 shadow-xl transition-transform ${
                stt.listening
                  ? 'border-amber-200 bg-terracotta-600 text-white'
                  : voicePhase === 'speaking'
                    ? 'border-gold-100 bg-forest-700 text-gold-100'
                    : 'border-gold-100/50 bg-forest-950 text-gold-100 hover:bg-forest-800'
              }`}
            >
              {stt.listening ? (
                <MicOff className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Mic className="h-6 w-6" aria-hidden="true" />
              )}
            </button>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-gold-100">
                {stateLabel}
              </p>
              <p className="mt-0.5 text-sm font-bold text-white">
                {stt.listening
                  ? isTe
                    ? 'తెలుగు లేదా ఇంగ్లీష్‌లో మాట్లాడండి…'
                    : 'Speak in Telugu, English, or mixed…'
                  : isTe
                    ? 'వాయిస్ కోసం మైక్రోఫోన్ నొక్కండి'
                    : 'Tap the orb to speak (push-to-talk)'}
              </p>
              {/* Real mic-driven waveform bars */}
              <div className="mt-2 flex h-4 items-end gap-1" aria-hidden="true">
                {[0.5, 0.9, 1.2, 0.8, 1.0, 0.6, 1.1, 0.7].map((m, i) => (
                  <span
                    key={i}
                    style={{
                      height: stt.listening
                        ? `${Math.max(20, Math.min(100, stt.micLevel * 100 * m))}%`
                        : voicePhase === 'speaking' && !staticMotion
                          ? `${35 + ((i * 23) % 55)}%`
                          : '25%',
                    }}
                    className={`w-1 rounded-full bg-gold-100 transition-all duration-100 ${
                      voicePhase === 'speaking' && !staticMotion ? 'animate-pulse' : ''
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Language, Auto-Speak & Speech Speed Controls */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            <select
              aria-label={isTe ? 'భాష ఎంపిక' : 'Language mode'}
              value={langMode}
              onChange={(e) => setLangMode(e.target.value)}
              className="rounded-lg border border-ivory-50/30 bg-forest-950 px-2.5 py-1.5 text-ivory-50"
            >
              <option value="auto">{isTe ? 'ఆటో గుర్తింపు' : 'Auto Detect'}</option>
              <option value="te">తెలుగు (te-IN)</option>
              <option value="en">English (en-IN)</option>
              <option value="mixed">Mixed (TE + EN)</option>
            </select>

            <button
              type="button"
              onClick={() => {
                setAutoSpeak((v) => !v);
                if (autoSpeak) tts.stop();
              }}
              aria-pressed={autoSpeak}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-semibold ${
                autoSpeak
                  ? 'border-gold-100 bg-gold-100 text-forest-950'
                  : 'border-ivory-50/30 bg-forest-950 text-ivory-50'
              }`}
            >
              {autoSpeak ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              <span>{isTe ? 'వాయిస్ జవాబు' : 'Voice Reply'}</span>
            </button>

            <label className="inline-flex items-center gap-1.5 rounded-lg border border-ivory-50/20 bg-forest-950 px-2.5 py-1">
              <span className="text-[11px]">{tts.rate.toFixed(2)}×</span>
              <input
                type="range"
                min={0.75}
                max={1.35}
                step={0.05}
                value={tts.rate}
                aria-label="Speech speed"
                onChange={(e) => tts.setRate(Number(e.target.value))}
                className="h-1 w-14 accent-gold-100"
              />
            </label>

            {availableVoices.length > 0 && (
              <select
                aria-label="Voice selection"
                value={tts.selectedVoiceURI}
                onChange={(e) => tts.setSelectedVoiceURI(e.target.value)}
                className="max-w-[140px] rounded-lg border border-ivory-50/30 bg-forest-950 px-2 py-1.5 text-[11px] text-ivory-50"
              >
                <option value="">{isTe ? 'ఆటో వాయిస్' : 'Auto Voice'}</option>
                {availableVoices.map((v) => (
                  <option key={v.uri} value={v.uri}>
                    {v.label}
                  </option>
                ))}
              </select>
            )}
          </div>
        </section>

        {/* Honest STT / TTS / Navigation Notices */}
        {(stt.error || tts.teluguVoiceMissing || !stt.supported || lastNavNotice) && (
          <div className="space-y-2 text-xs">
            {!stt.supported && (
              <p className="rounded-xl border border-status-pending/30 bg-gold-100/70 px-4 py-2.5 text-ink-900">
                {isTe
                  ? 'ఈ బ్రౌజర్‌లో మైక్రోఫోన్ STT సపోర్ట్ లేదు (Chrome/Edge సిఫార్సు). మీరు టైప్ చేసి అడగవచ్చు.'
                  : 'Browser SpeechRecognition is unavailable here (use Chrome/Edge for voice). Text input works fully.'}
              </p>
            )}
            {stt.error && (
              <p className="rounded-xl border border-status-danger/30 bg-terracotta-100 px-4 py-2.5 font-medium text-status-danger">
                {isTe ? stt.error.te : stt.error.en}
              </p>
            )}
            {tts.teluguVoiceMissing && (
              <p className="rounded-xl border border-status-pending/30 bg-gold-100/70 px-4 py-2.5 text-ink-900">
                {isTe
                  ? 'ఈ పరికరంలో తెలుగు వాయిస్ ప్యాక్ (te-IN) అందుబాటులో లేదు. ఇంగ్లీష్ వాయిస్‌తో తెలుగును తప్పుగా చదవము — సమాధానం టెక్స్ట్‌లో చూడండి.'
                  : 'No Telugu (te-IN) voice pack was detected on this browser/OS. We never fake Telugu using an English voice — please read the Telugu reply below.'}
              </p>
            )}
            {lastNavNotice && (
              <p className="rounded-xl border border-forest-700/30 bg-forest-100 px-4 py-2.5 font-semibold text-forest-900">
                {lastNavNotice}
              </p>
            )}
          </div>
        )}

        {/* Active TTS Playback Controls (Pause / Resume / Stop / Replay) */}
        {(tts.speaking || tts.lastSpokenText) && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {tts.speaking && !tts.paused && (
              <button
                type="button"
                onClick={tts.pause}
                className="inline-flex items-center gap-1 rounded-lg border border-sand-200 bg-surface px-3 py-1.5 font-semibold text-forest-900"
              >
                <Pause className="h-3.5 w-3.5" /> Pause
              </button>
            )}
            {tts.speaking && tts.paused && (
              <button
                type="button"
                onClick={tts.resume}
                className="inline-flex items-center gap-1 rounded-lg border border-sand-200 bg-surface px-3 py-1.5 font-semibold text-forest-900"
              >
                <Play className="h-3.5 w-3.5" /> Resume
              </button>
            )}
            {tts.speaking && (
              <button
                type="button"
                onClick={tts.stop}
                className="inline-flex items-center gap-1 rounded-lg bg-status-danger px-3 py-1.5 font-semibold text-white"
              >
                <Square className="h-3.5 w-3.5" /> {isTe ? 'ఆపు' : 'Stop Speaking'}
              </button>
            )}
            {tts.lastSpokenText && !tts.speaking && (
              <button
                type="button"
                onClick={() => tts.replay()}
                className="inline-flex items-center gap-1 rounded-lg border border-sand-200 bg-surface px-3 py-1.5 font-semibold text-forest-900"
              >
                <Volume2 className="h-3.5 w-3.5" /> {isTe ? 'మళ్లీ విను' : 'Replay Last'}
              </button>
            )}
          </div>
        )}

        {/* Suggested Questions & Safe Voice Commands */}
        {status?.suggestedQuestions?.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-500">
              <Sparkles className="h-3.5 w-3.5 text-gold-700" aria-hidden="true" />
              {t('ai.tryAsking')}:
            </span>
            {status.suggestedQuestions.map((s) => (
              <button
                key={s.en}
                type="button"
                onClick={() => handleAsk(isTe ? s.te : s.en)}
                className="rounded-full border border-sand-200 bg-surface px-3 py-1 text-xs font-medium text-forest-900 hover:bg-forest-100"
              >
                {isTe ? s.te : s.en}
              </button>
            ))}
          </div>
        )}

        {/* Chat Conversation Container */}
        <div
          aria-live="polite"
          className={`min-h-[260px] space-y-4 rounded-3xl border p-5 shadow-card ${
            darkCard
              ? 'border-forest-800 bg-forest-900 text-ivory-50'
              : 'border-sand-200 bg-surface text-ink-900'
          }`}
        >
          {messages.length === 0 ? (
            <div className="py-10 text-center">
              <Bot className="mx-auto h-9 w-9 text-forest-700" aria-hidden="true" />
              <p
                className={`mt-3 text-sm font-bold ${darkCard ? 'text-gold-100' : 'text-forest-900'}`}
              >
                {t('ai.emptyTitle')}
              </p>
              <p className={`mt-1 text-xs ${darkCard ? 'text-ivory-50/75' : 'text-ink-600'}`}>
                {isTe
                  ? 'ఉదా: "Open Gram Sabha", "మన గ్రామ మ్యాప్ చూపించు", "padhakalu chupinchu", లేదా "1/70 చట్టం గురించి చెప్పు"'
                  : 'Try: "Open Gram Sabha", "మన గ్రామ మ్యాప్ చూపించు", "padhakalu chupinchu", or "Explain Regulation 1/70"'}
              </p>
            </div>
          ) : (
            messages.map((m, idx) =>
              m.role === 'user' ? (
                <div key={idx} className="flex justify-end">
                  <div className="max-w-lg rounded-2xl rounded-tr-sm bg-forest-900 px-4 py-2.5 text-sm text-ivory-50">
                    {m.text}
                  </div>
                </div>
              ) : (
                <div
                  key={idx}
                  className="space-y-3 rounded-2xl rounded-tl-sm border border-sand-200 bg-ivory-50 p-4 text-sm text-ink-900"
                >
                  {m.hadPii && (
                    <p className="inline-flex items-center gap-1.5 rounded-lg bg-terracotta-100 px-3 py-1.5 text-xs font-semibold text-terracotta-700">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {t('ai.piiRedacted')}
                    </p>
                  )}
                  {m.guardNotice && (
                    <p className="rounded-lg border border-gold-600/30 bg-gold-100/50 px-3 py-2 text-xs font-medium text-forest-900">
                      {m.guardNotice}
                    </p>
                  )}
                  <p className="leading-relaxed">{m.answer}</p>

                  {/* Quick Copy + Speak Buttons */}
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-ink-600">
                    <button
                      type="button"
                      onClick={() => copyText(m.answer, idx)}
                      className="inline-flex items-center gap-1 rounded border border-sand-200 bg-surface px-2 py-0.5 font-semibold hover:bg-sand-100"
                    >
                      {copiedIdx === idx ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      <span>{copiedIdx === idx ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        pausePlayback();
                        tts.speak(m.answer, m.nlp?.responseLang || (isTe ? 'te' : 'en'));
                      }}
                      className="inline-flex items-center gap-1 rounded border border-sand-200 bg-surface px-2 py-0.5 font-semibold hover:bg-sand-100"
                    >
                      <Volume2 className="h-3 w-3" />
                      <span>{isTe ? 'వినండి' : 'Speak'}</span>
                    </button>
                    {m.nlp?.detectedLanguage && (
                      <span className="rounded bg-sand-100 px-2 py-0.5">
                        {m.nlp.detectedLanguage} · {m.nlp.intent}
                        {m.nlp.usedContext ? ' · context' : ''}
                      </span>
                    )}
                  </div>

                  {m.citations?.length > 0 && (
                    <div className="space-y-2 border-t border-sand-200 pt-3">
                      <p className="text-[11px] font-bold uppercase tracking-wide text-ink-500">
                        {t('ai.citationsLabel')}
                      </p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {m.citations.map((c) => (
                          <div
                            key={c.id}
                            className="rounded-xl border border-sand-200 bg-surface p-3 text-xs"
                          >
                            <StatusPill status={c.verificationStatus} />
                            <p className="mt-1.5 font-bold text-forest-900">
                              {isTe && c.title.te ? c.title.te : c.title.en}
                            </p>
                            <div className="mt-1.5 flex items-center gap-3">
                              <Link
                                to={c.url}
                                className="font-semibold text-forest-700 hover:underline"
                              >
                                {t('common.readMore')} →
                              </Link>
                              {c.sourceUrl && (
                                <a
                                  href={c.sourceUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-0.5 text-ink-500 hover:underline"
                                >
                                  Source
                                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                </a>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <p className="text-[11px] text-ink-500">{m.disclaimer}</p>
                </div>
              )
            )
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Live Interim Transcript Display */}
        {stt.interimTranscript && (
          <p className="rounded-xl border border-gold-600/30 bg-gold-100/50 px-4 py-2 text-xs italic text-forest-900">
            {stt.interimTranscript}
          </p>
        )}

        {/* Editable Question Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk(question);
          }}
          className="flex flex-wrap gap-2"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={t('ai.inputPlaceholder')}
            aria-label={t('ai.inputPlaceholder')}
            maxLength={400}
            className="min-w-[200px] flex-1 rounded-xl border border-sand-200 bg-surface px-4 py-3 text-sm text-ink-900 focus:border-forest-700 focus:outline-none"
          />
          <button
            type="submit"
            disabled={askMutation.isPending || question.trim().length < 2}
            className="inline-flex items-center gap-1.5 rounded-xl bg-forest-900 px-5 py-3 text-sm font-bold text-gold-100 disabled:opacity-50"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            {t('ai.send')}
          </button>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                tts.stop();
                stt.stop();
                setMessages([]);
                setLastNavNotice('');
              }}
              aria-label={t('ai.clearChat')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-sand-200 bg-surface px-3.5 py-3 text-xs font-semibold text-ink-700 hover:bg-sand-100"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              {t('ai.clearChat')}
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
