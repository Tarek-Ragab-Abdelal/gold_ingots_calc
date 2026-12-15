import { useEffect, useRef, useState } from 'react';

const DURATION = 480;

/**
 * Rolls a figure from what is on screen to its new value. A change of `key`
 * (another currency, saved data loading) jumps instead: the two figures aren't
 * comparable. Also jumps for people who asked their device for less motion.
 */
export function useRoll(value: number, key: string): number {
  const [shown, setShown] = useState({ key, value });
  const current = useRef(value);
  const lastKey = useRef(key);

  useEffect(() => {
    const from = current.current;
    const jump = lastKey.current !== key || from === value || !Number.isFinite(from) || !Number.isFinite(value)
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    lastKey.current = key;
    const set = (v: number) => {
      current.current = v;
      setShown({ key, value: v });
    };
    if (jump) {
      set(value);
      return;
    }
    const start = performance.now();
    let frame = requestAnimationFrame(function step(time) {
      const p = Math.min(1, Math.max(0, (time - start) / DURATION));
      set(p === 1 ? value : from + (value - from) * (1 - (1 - p) ** 3));
      if (p < 1) frame = requestAnimationFrame(step);
    });
    // Frames stop in a hidden tab; the right figure must still land.
    const end = setTimeout(() => set(value), DURATION + 60);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(end);
    };
  }, [value, key]);

  return shown.key === key ? shown.value : value;
}
