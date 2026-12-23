import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { OFFICIAL_ANTHEM } from '../config/anthem.config';
import { AnthemContext } from './anthemContextBase';

/**
 * Persistent audio state across all internal React Router page navigations.
 * Respects browser autoplay restrictions: NEVER calls play() automatically on mount.
 */
export function AnthemProvider({ children }) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [volume, setVolumeState] = useState(0.75);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dockVisible, setDockVisible] = useState(false);
  const [playbackError, setPlaybackError] = useState('');

  const configured = Boolean(OFFICIAL_ANTHEM.audioConfigured && OFFICIAL_ANTHEM.audioUrl);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = isMuted ? 0 : volume;
    audio.loop = repeat;
  }, [volume, isMuted, repeat]);

  const togglePlay = useCallback(async () => {
    setDockVisible(true);
    setPlaybackError('');
    if (!configured) {
      setDrawerOpen(true);
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setPlaybackError('Playback blocked by browser. Please tap Play again.');
        setIsPlaying(false);
      }
    }
  }, [configured, isPlaying]);

  const seek = useCallback(
    (nextTime) => {
      const audio = audioRef.current;
      if (!audio || !configured) return;
      const clamped = Math.max(0, Math.min(nextTime, duration || 0));
      audio.currentTime = clamped;
      setCurrentTime(clamped);
    },
    [configured, duration]
  );

  const setVolume = useCallback((val) => {
    const clamped = Math.max(0, Math.min(1, Number(val)));
    setVolumeState(clamped);
    if (clamped > 0) setIsMuted(false);
  }, []);

  const toggleMute = useCallback(() => setIsMuted((m) => !m), []);
  const toggleRepeat = useCallback(() => setRepeat((r) => !r), []);
  const openDrawer = useCallback(() => {
    setDockVisible(true);
    setDrawerOpen(true);
  }, []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const pausePlayback = useCallback(() => {
    const audio = audioRef.current;
    if (audio && !audio.paused) audio.pause();
    setIsPlaying(false);
  }, []);

  const dismissDock = useCallback(() => {
    const audio = audioRef.current;
    if (audio && isPlaying) audio.pause();
    setIsPlaying(false);
    setDrawerOpen(false);
    setDockVisible(false);
  }, [isPlaying]);

  const value = useMemo(
    () => ({
      anthem: OFFICIAL_ANTHEM,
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
      pausePlayback,
      seek,
      setVolume,
      toggleMute,
      toggleRepeat,
      openDrawer,
      closeDrawer,
      dismissDock,
    }),
    [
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
      pausePlayback,
      seek,
      setVolume,
      toggleMute,
      toggleRepeat,
      openDrawer,
      closeDrawer,
      dismissDock,
    ]
  );

  return (
    <AnthemContext.Provider value={value}>
      {configured && (
        <audio
          ref={audioRef}
          src={OFFICIAL_ANTHEM.audioUrl}
          preload="metadata"
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
          onEnded={() => {
            if (!repeat) setIsPlaying(false);
          }}
          onError={() => {
            setIsPlaying(false);
            setPlaybackError('Audio file could not be loaded.');
          }}
        />
      )}
      {children}
    </AnthemContext.Provider>
  );
}
