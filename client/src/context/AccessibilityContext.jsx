import { useEffect, useState } from 'react';
import { AccessibilityContext } from './useAccessibility';

const LOW_BW_KEY = 'salugu360_low_bandwidth';

function detectSaveData() {
  try {
    if (localStorage.getItem(LOW_BW_KEY) === '1') return true;
    if (localStorage.getItem(LOW_BW_KEY) === '0') return false;
    return Boolean(navigator?.connection?.saveData);
  } catch {
    return false;
  }
}

export function AccessibilityProvider({ children }) {
  const [fontScale, setFontScale] = useState(100);
  const [highContrast, setHighContrast] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(() => {
    try {
      return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    } catch {
      return false;
    }
  });
  const [lowBandwidth, setLowBandwidth] = useState(detectSaveData);

  useEffect(() => {
    document.documentElement.style.fontSize = `${fontScale}%`;
  }, [fontScale]);

  useEffect(() => {
    document.documentElement.classList.toggle('high-contrast', highContrast);
  }, [highContrast]);

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reduceMotion);
  }, [reduceMotion]);

  useEffect(() => {
    document.documentElement.classList.toggle('low-bandwidth', lowBandwidth);
    try {
      localStorage.setItem(LOW_BW_KEY, lowBandwidth ? '1' : '0');
    } catch {
      // ignore storage restrictions
    }
  }, [lowBandwidth]);

  const value = {
    fontScale,
    decreaseFont: () => setFontScale((prev) => Math.max(90, prev - 10)),
    resetFont: () => setFontScale(100),
    increaseFont: () => setFontScale((prev) => Math.min(130, prev + 10)),
    highContrast,
    toggleContrast: () => setHighContrast((prev) => !prev),
    reduceMotion,
    toggleMotion: () => setReduceMotion((prev) => !prev),
    lowBandwidth,
    toggleLowBandwidth: () => setLowBandwidth((prev) => !prev),
  };

  return <AccessibilityContext.Provider value={value}>{children}</AccessibilityContext.Provider>;
}
