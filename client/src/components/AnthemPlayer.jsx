import { useTranslation } from 'react-i18next';
import {
  ChevronDown,
  ChevronUp,
  Music2,
  Pause,
  Play,
  Repeat,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useAnthem } from '../context/useAnthem';
import { useAccessibility } from '../context/useAccessibility';

function formatTime(secs) {
  if (!Number.isFinite(secs) || secs <= 0) return '0:00';
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function AnthemPlayer() {
  const { i18n, t } = useTranslation();
  const isTe = i18n.language === 'te';
  const { reduceMotion } = useAccessibility();
  const {
    anthem,
    configured,
    isPlaying,
    isMuted,
    repeat,
    volume,
    currentTime,
    duration,
    drawerOpen,
    dockVisible,
    playbackError,
    togglePlay,
    seek,
    setVolume,
    toggleMute,
    toggleRepeat,
    openDrawer,
    closeDrawer,
    dismissDock,
  } = useAnthem();

  if (!dockVisible) return null;

  const title = isTe ? anthem.title.te : anthem.title.en;
  const lyricsLines = isTe ? anthem.lyrics.te : anthem.lyrics.en;
  const showBars = isPlaying && !reduceMotion;

  return (
    <aside
      aria-label={title}
      className="fixed right-3 bottom-3 left-3 z-[1200] mx-auto max-w-2xl rounded-2xl border border-gold-600/40 bg-forest-950/95 text-ivory-50 shadow-2xl backdrop-blur"
    >
      {/* Expandable Lyrics & Credits Drawer */}
      {drawerOpen && (
        <div className="max-h-72 overflow-y-auto border-b border-forest-800 px-4 py-4 text-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-bold text-gold-100">{title}</p>
              <p className="text-xs text-ivory-50/75">
                {isTe ? anthem.subtitle.te : anthem.subtitle.en}
              </p>
            </div>
            <button
              type="button"
              onClick={closeDrawer}
              aria-label={t('anthem.collapse')}
              className="rounded-lg p-1 hover:bg-forest-800"
            >
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>

          {!configured ? (
            <div className="mt-3 rounded-xl border border-gold-600/30 bg-forest-900/70 p-3 text-xs leading-relaxed text-ivory-50/90">
              <p className="font-semibold text-gold-100">{t('anthem.awaitingTitle')}</p>
              <p className="mt-1">{isTe ? anthem.rightsNote.te : anthem.rightsNote.en}</p>
            </div>
          ) : lyricsLines.length > 0 ? (
            <div className="mt-3 space-y-1.5 text-ivory-50/90">
              {lyricsLines.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          ) : null}

          {anthem.credits && (
            <p className="mt-3 border-t border-forest-800 pt-2 text-xs text-ivory-50/70">
              {anthem.credits}
            </p>
          )}
        </div>
      )}

      {/* Compact Persistent Control Dock */}
      <div className="flex flex-wrap items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? t('anthem.pause') : t('anthem.play')}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-100 text-forest-950 transition hover:bg-white"
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Music2 className="h-3.5 w-3.5 shrink-0 text-gold-100" aria-hidden="true" />
            <p className="truncate text-xs font-bold text-ivory-50 sm:text-sm">{title}</p>
            {/* Subtle CSS Audio Visualizer (disabled when reduce-motion is active) */}
            <span className="flex h-3.5 items-end gap-0.5" aria-hidden="true">
              {[0, 1, 2, 3].map((idx) => (
                <span
                  key={idx}
                  className={`w-0.5 rounded-full bg-gold-100 ${showBars ? 'animate-pulse' : ''}`}
                  style={{ height: showBars ? `${45 + ((idx * 23) % 55)}%` : '35%' }}
                />
              ))}
            </span>
          </div>

          {configured ? (
            <div className="mt-1 flex items-center gap-2 text-[11px] text-ivory-50/75">
              <span>{formatTime(currentTime)}</span>
              <input
                type="range"
                min={0}
                max={duration || 1}
                step={0.5}
                value={currentTime}
                aria-label={t('anthem.seek')}
                onChange={(e) => seek(Number(e.target.value))}
                className="h-1 flex-1 cursor-pointer accent-gold-100"
              />
              <span>{formatTime(duration)}</span>
            </div>
          ) : (
            <p className="mt-0.5 truncate text-[11px] text-gold-100/90">
              {t('anthem.awaitingShort')}
            </p>
          )}
          {playbackError && (
            <p className="mt-0.5 text-[11px] text-terracotta-100">{playbackError}</p>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={toggleRepeat}
            aria-pressed={repeat}
            aria-label={t('anthem.repeat')}
            className={`rounded-lg p-1.5 ${
              repeat ? 'bg-forest-700 text-gold-100' : 'text-ivory-50/80 hover:bg-forest-800'
            }`}
          >
            <Repeat className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? t('anthem.unmute') : t('anthem.mute')}
            className="rounded-lg p-1.5 text-ivory-50/80 hover:bg-forest-800"
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </button>

          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={isMuted ? 0 : volume}
            aria-label={t('anthem.volume')}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="hidden h-1 w-16 cursor-pointer accent-gold-100 sm:block"
          />

          <button
            type="button"
            onClick={drawerOpen ? closeDrawer : openDrawer}
            aria-expanded={drawerOpen}
            aria-label={t('anthem.lyrics')}
            className="rounded-lg p-1.5 text-ivory-50/80 hover:bg-forest-800"
          >
            {drawerOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={dismissDock}
            aria-label={t('anthem.close')}
            className="rounded-lg p-1.5 text-ivory-50/70 hover:bg-forest-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
