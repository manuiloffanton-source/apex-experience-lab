export type QualityMode = 'auto' | 'high' | 'balanced' | 'lite';

export interface ResolvedQuality {
  mode: QualityMode;
  effectiveTier: 'high' | 'balanced' | 'lite';
  useCinematicFallback: boolean;
  dpr: [number, number];
  envResolution: number;
  reflectorResolution: number;
  reflectorBlur: [number, number];
  dynamicEnvFrames: number;
  liquidSegments: number;
  antialias: boolean;
  shadows: boolean;
}

let cachedWebGLSupport: boolean | null = null;

export function detectWebGLSupport(): boolean {
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { powerPreference: 'high-performance' }) ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    cachedWebGLSupport = Boolean(gl);
    if (gl && 'getExtension' in gl) {
      const loseCtx = (gl as WebGLRenderingContext).getExtension('WEBGL_lose_context');
      loseCtx?.loseContext();
    }
  } catch {
    cachedWebGLSupport = false;
  }
  return cachedWebGLSupport;
}

export function resolveQuality(
  requested: QualityMode,
  isMobile: boolean,
  prefersReducedMotion: boolean,
  webglSupported: boolean
): ResolvedQuality {
  if (!webglSupported || requested === 'lite') {
    return {
      mode: requested,
      effectiveTier: 'lite',
      useCinematicFallback: true,
      dpr: [1, 1],
      envResolution: 128,
      reflectorResolution: 256,
      reflectorBlur: [200, 80],
      dynamicEnvFrames: 1,
      liquidSegments: 48,
      antialias: false,
      shadows: false,
    };
  }

  const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 4 : 4;
  const deviceMemory =
    typeof navigator !== 'undefined' && 'deviceMemory' in navigator
      ? Number((navigator as Navigator & { deviceMemory?: number }).deviceMemory || 4)
      : 4;

  const autoTier: 'high' | 'balanced' =
    isMobile || cores <= 4 || deviceMemory <= 4 ? 'balanced' : 'high';

  const effectiveTier = requested === 'auto' ? autoTier : requested;

  if (effectiveTier === 'balanced') {
    return {
      mode: requested,
      effectiveTier: 'balanced',
      useCinematicFallback: false,
      dpr: isMobile ? [1, 1.5] : [1, 1.65],
      envResolution: isMobile ? 256 : 384,
      reflectorResolution: isMobile ? 512 : 768,
      reflectorBlur: [260, 100],
      dynamicEnvFrames: prefersReducedMotion ? 1 : 2,
      liquidSegments: isMobile ? 72 : 96,
      antialias: true,
      shadows: false,
    };
  }

  return {
    mode: requested,
    effectiveTier: 'high',
    useCinematicFallback: false,
    dpr: isMobile ? [1, 1.75] : [1, 2],
    envResolution: 512,
    reflectorResolution: 1024,
    reflectorBlur: [320, 120],
    dynamicEnvFrames: prefersReducedMotion ? 1 : Infinity,
    liquidSegments: 144,
    antialias: true,
    shadows: true,
  };
}
