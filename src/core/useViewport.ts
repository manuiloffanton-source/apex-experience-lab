import { useEffect, useState } from 'react';

export interface ViewportState {
  width: number;
  height: number;
  isMobile: boolean;
  isTablet: boolean;
  isPortrait: boolean;
  isTouch: boolean;
  prefersReducedMotion: boolean;
}

function readViewport(): ViewportState {
  if (typeof window === 'undefined') {
    return {
      width: 1440,
      height: 900,
      isMobile: false,
      isTablet: false,
      isPortrait: false,
      isTouch: false,
      prefersReducedMotion: false,
    };
  }
  const width = window.innerWidth;
  const height = window.innerHeight;
  const isTouch =
    'ontouchstart' in window || (navigator.maxTouchPoints ?? 0) > 0;
  const prefersReducedMotion = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

  return {
    width,
    height,
    isMobile: width < 768,
    isTablet: width >= 768 && width < 1100,
    isPortrait: height > width,
    isTouch,
    prefersReducedMotion,
  };
}

export function useViewport(): ViewportState {
  const [viewport, setViewport] = useState<ViewportState>(readViewport);

  useEffect(() => {
    let rafId = 0;
    const handleUpdate = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setViewport(readViewport());
      });
    };

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    window.addEventListener('resize', handleUpdate, { passive: true });
    window.addEventListener('orientationchange', handleUpdate);
    motionQuery.addEventListener?.('change', handleUpdate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleUpdate);
      window.removeEventListener('orientationchange', handleUpdate);
      motionQuery.removeEventListener?.('change', handleUpdate);
    };
  }, []);

  return viewport;
}
