"use client";

import { useEffect, useState } from "react";

function parseReadTime(readTime: string): number {
  const seconds = Number.parseInt(readTime, 10);
  return Number.isFinite(seconds) ? Math.max(8, seconds) : 18;
}

export function useReadingProgress(readTime: string, active: boolean) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!active || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const resetFrame = requestAnimationFrame(() => setProgress(active ? 1 : 0));
      return () => cancelAnimationFrame(resetFrame);
    }

    const duration = parseReadTime(readTime) * 1000;
    const startedAt = performance.now();
    let frame = 0;

    function tick(now: number) {
      const next = Math.min(1, (now - startedAt) / duration);
      setProgress(next);
      if (next < 1) frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, readTime]);

  return progress;
}
