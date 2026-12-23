import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Music2, Sparkles, WifiOff, X } from 'lucide-react';
import { useAccessibility } from '../context/useAccessibility';
import { useAnthem } from '../context/useAnthem';

const STORAGE_KEY = 'salugu360_launch_intro_seen_v2';
export const REPLAY_LAUNCH_EVENT = 'salugu360:replay-launch';

const PETALS = [
  { left: '8%', dur: '9.5s', delay: '0s', size: 'h-2.5 w-3.5', color: 'bg-gold-100/80' },
  { left: '19%', dur: '11.2s', delay: '1.1s', size: 'h-2 w-3', color: 'bg-terracotta-100/80' },
  { left: '31%', dur: '10.4s', delay: '2.3s', size: 'h-2.5 w-3', color: 'bg-amber-200/75' },
  { left: '46%', dur: '12s', delay: '0.6s', size: 'h-2 w-2.5', color: 'bg-gold-100/75' },
  { left: '61%', dur: '9.8s', delay: '1.8s', size: 'h-3 w-3.5', color: 'bg-orange-200/75' },
  { left: '74%', dur: '11.6s', delay: '0.3s', size: 'h-2 w-3', color: 'bg-gold-100/80' },
  { left: '86%', dur: '10.8s', delay: '2.8s', size: 'h-2.5 w-3', color: 'bg-terracotta-100/70' },
  { left: '93%', dur: '12.4s', delay: '1.4s', size: 'h-2 w-2.5', color: 'bg-amber-100/80' },
];

const SPARKLES = [
  { left: '22%', top: '38%', dur: '4.4s', delay: '0.2s' },
  { left: '35%', top: '26%', dur: '5.2s', delay: '1.1s' },
  { left: '52%', top: '22%', dur: '4.8s', delay: '0.5s' },
  { left: '68%', top: '30%', dur: '5.6s', delay: '1.6s' },
  { left: '78%', top: '44%', dur: '4.2s', delay: '0.9s' },
  { left: '14%', top: '52%', dur: '5.1s', delay: '1.9s' },
  { left: '85%', top: '28%', dur: '4.9s', delay: '0.3s' },
  { left: '44%', top: '48%', dur: '5.5s', delay: '2.1s' },
];

/**
 * Phase 21 Realistic Cinematic Grand Launch Welcome (~10s gentle choreography).
 *
 * STRICT ETHICS, ACCESSIBILITY & PERFORMANCE:
 * - Clearly labeled as an artistic cinematic visualization (NOT an actual photograph of Salugu).
 * - Immediately skippable via Skip Intro button or Escape key.
 * - Zero forced audio autoplay; visitor chooses explicitly to open the Official Anthem Player.
 * - Full reduced-motion & low-bandwidth static fallback (zero particles/Ken Burns).
 * - Never blocks repeat visits within the same session (replayable on demand via REPLAY_LAUNCH_EVENT).
 */
export function GrandLaunchWelcome() {
  const { i18n } = useTranslation();
  const { pathname } = useLocation();
  const isTe = i18n.language === 'te';
  const { reduceMotion, lowBandwidth, toggleLowBandwidth } = useAccessibility();
  const { openDrawer } = useAnthem();
  const [visible, setVisible] = useState(false);

  const staticMode = reduceMotion || lowBandwidth;

  useEffect(() => {
    // Only auto-show cinematic intro on homepage `/` so deep-links stay blazing fast on mobile.
    if (pathname === '/') {
      try {
        if (sessionStorage.getItem(STORAGE_KEY) !== '1') {
          setVisible(true);
        }
      } catch {
        setVisible(false);
      }
    }

    const onReplay = () => setVisible(true);
    window.addEventListener(REPLAY_LAUNCH_EVENT, onReplay);
    return () => window.removeEventListener(REPLAY_LAUNCH_EVENT, onReplay);
  }, [pathname]);

  const dismiss = useCallback(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // ignore storage limits
    }
    setVisible(false);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const onKey = (e) => {
      if (e.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, dismiss]);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="మన సలుగు పంచాయతీ — SALUGU 360° Grand Launch"
      className="fixed inset-0 z-[1300] flex flex-col items-center justify-center overflow-hidden bg-forest-950 text-ivory-50"
    >
      {/* 1. Realistic Eastern Ghats Village Dawn Scene (WebP + JPG fallback) */}
      {!lowBandwidth ? (
        <picture className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden">
          <source
            srcSet="/images/launch/eastern-ghats-village-dawn-mobile.webp 760w, /images/launch/eastern-ghats-village-dawn.webp 1440w"
            sizes="100vw"
            type="image/webp"
          />
          <img
            src="/images/launch/eastern-ghats-village-dawn.jpg"
            alt=""
            aria-hidden="true"
            width="1440"
            height="810"
            fetchPriority="high"
            decoding="async"
            className={`h-full w-full object-cover object-center ${
              staticMode ? '' : 'anim-ken-burns'
            }`}
          />
        </picture>
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-forest-950 via-forest-900 to-[#2b1f14]"
        />
      )}

      {/* 2. Subtle cinema readability scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-950/92 via-forest-950/48 to-forest-950/65"
      />

      {/* 3. Golden sunrise volumetric rays (decorative, disabled in low-bw / reduced-motion) */}
      {!staticMode && (
        <div
          aria-hidden="true"
          className="decorative-motion anim-sunbeam pointer-events-none absolute -top-20 right-[8%] h-[130vh] w-72 bg-gradient-to-b from-amber-200/35 via-gold-100/12 to-transparent blur-2xl"
        />
      )}

      {/* 4. Drifting morning mist clouds */}
      {!staticMode && (
        <div
          aria-hidden="true"
          className="decorative-motion anim-mist pointer-events-none absolute inset-x-0 top-[26%] h-40 rounded-full bg-gradient-to-r from-transparent via-ivory-50/22 to-transparent blur-3xl"
        />
      )}

      {/* 5. Gliding birds silhouette across the dawn sky */}
      {!staticMode && (
        <svg
          aria-hidden="true"
          viewBox="0 0 180 48"
          className="decorative-motion anim-birds pointer-events-none absolute top-[18%] left-0 h-10 w-36 text-forest-950/70"
        >
          <path
            d="M12,24 Q20,16 28,24 Q36,16 44,24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M66,14 Q73,8 80,14 Q87,8 94,14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M114,28 Q121,21 128,28 Q135,21 142,28"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      )}

      {/* 6. Falling gulmohar & marigold flower petals */}
      {!staticMode && (
        <div
          aria-hidden="true"
          className="decorative-motion pointer-events-none absolute inset-0 overflow-hidden"
        >
          {PETALS.map((p, idx) => (
            <span
              key={idx}
              style={{
                left: p.left,
                '--petal-dur': p.dur,
                '--petal-delay': p.delay,
              }}
              className={`anim-petal absolute -top-6 rounded-full rounded-tr-none blur-[0.3px] ${p.size} ${p.color}`}
            />
          ))}
        </div>
      )}

      {/* 7. Golden floating shimmer particles */}
      {!staticMode && (
        <div
          aria-hidden="true"
          className="decorative-motion pointer-events-none absolute inset-0 overflow-hidden"
        >
          {SPARKLES.map((s, idx) => (
            <span
              key={idx}
              style={{
                left: s.left,
                top: s.top,
                '--sp-dur': s.dur,
                '--sp-delay': s.delay,
              }}
              className="anim-sparkle absolute h-1.5 w-1.5 rounded-full bg-amber-200 shadow-[0_0_12px_rgba(247,220,136,0.9)]"
            />
          ))}
        </div>
      )}

      {/* Top Controls Bar: Low-bandwidth toggle + Immediate Skip */}
      <div className="absolute top-4 right-4 left-4 z-20 flex items-center justify-between gap-2 sm:top-6 sm:right-6 sm:left-6">
        <button
          type="button"
          onClick={toggleLowBandwidth}
          aria-pressed={lowBandwidth}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur transition ${
            lowBandwidth
              ? 'border-gold-100 bg-gold-100 text-forest-950'
              : 'border-ivory-50/30 bg-forest-950/60 text-ivory-50 hover:bg-forest-900'
          }`}
        >
          <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isTe ? 'తక్కువ డేటా మోడ్' : 'Low Data Mode'}</span>
        </button>

        <button
          type="button"
          onClick={dismiss}
          className="inline-flex items-center gap-1.5 rounded-full border border-ivory-50/40 bg-forest-950/70 px-4 py-1.5 text-xs font-semibold text-ivory-50 backdrop-blur transition hover:bg-forest-800"
        >
          <span>{isTe ? 'వదిలివేయండి' : 'Skip Intro'}</span>
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Central Grand Reveal */}
      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-6 text-center">
        {/* Original Salugu 360° Circular Emblem */}
        <div
          className={`relative flex h-28 w-28 items-center justify-center rounded-full shadow-[0_0_50px_rgba(229,193,88,0.35)] sm:h-32 sm:w-32 ${
            staticMode ? '' : 'anim-logo-reveal'
          }`}
        >
          <img
            src="/brand/salugu-logo-primary.svg"
            alt="SALUGU 360° circular emblem"
            className="h-full w-full rounded-full"
          />
        </div>

        <p className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-gold-100/40 bg-forest-950/70 px-3.5 py-1 text-xs font-semibold text-gold-100 backdrop-blur">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isTe ? 'స్వతంత్ర పౌర డిజిటల్ వేదిక' : 'Independent Civic Digital Ecosystem'}</span>
        </p>

        {/* Exact Grand Title Reveal requested by owner */}
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white drop-shadow sm:text-5xl">
          <span className="block text-gold-100">మన సలుగు పంచాయతీ</span>
          <span className="mt-1 block text-4xl tracking-wider text-white sm:text-6xl">
            SALUGU 360°
          </span>
        </h1>

        <p className="mt-4 text-base font-semibold text-amber-100 drop-shadow sm:text-xl">
          మన ఊరు • మన మూలాలు • మన భవిష్యత్తు
        </p>
        <p className="mt-1.5 text-sm font-medium tracking-wide text-ivory-50/90 sm:text-base">
          Every Home. Every Voice. Every Dream.
        </p>

        {/* Bilingual Actions */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={dismiss}
            className="inline-flex items-center gap-2 rounded-xl bg-gold-100 px-7 py-3.5 text-sm font-bold text-forest-950 shadow-xl transition hover:bg-white"
          >
            <span>{isTe ? 'గ్రామంలోకి ప్రవేశించండి' : 'Enter Village'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => {
              dismiss();
              openDrawer();
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-ivory-50/45 bg-forest-950/65 px-5 py-3.5 text-sm font-semibold text-ivory-50 backdrop-blur transition hover:bg-forest-800"
          >
            <Music2 className="h-4 w-4 text-gold-100" aria-hidden="true" />
            <span>{isTe ? 'మన సలుగు గీతం' : 'Mana Salugu Anthem'}</span>
          </button>
        </div>

        {/* Gentle 10-second visual pacing bar */}
        {!staticMode && (
          <div
            aria-hidden="true"
            className="mt-7 h-0.5 w-48 overflow-hidden rounded-full bg-ivory-50/25"
          >
            <div className="anim-progress-10s h-full w-full bg-gold-100" />
          </div>
        )}

        {/* Honest disclosure distinguishing artistic AI visualization from real photos */}
        <p className="mt-4 max-w-xl text-[11px] leading-relaxed text-ivory-50/75">
          {isTe
            ? 'కళాత్మక సినిమాటిక్ దృశ్యం (AI-ఆధారిత చిత్రీకరణ — సలుగు నివాసితుల నిజమైన ఛాయాచిత్రం కాదు). సంగీతం స్వయంచాలకంగా ప్లే కాదు.'
            : 'Artistic cinematic visualization inspired by the Eastern Ghats — not an actual photograph of Salugu residents. Zero audio autoplays.'}
        </p>
      </div>
    </div>
  );
}
