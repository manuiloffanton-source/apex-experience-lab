import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import { useProgress } from '@react-three/drei';
import { SceneCanvas } from '../../shared/SceneCanvas';
import { QualityMode, ResolvedQuality } from '../../core/quality';
import { ViewportState } from '../../core/useViewport';
import { assetUrl } from '../../core/assets';
import { CinematicScene } from './CinematicScene';
import { CinematicTypography } from './CinematicTypography';
import { CinematicHUD } from './CinematicHUD';
import { CINEMATIC_ACTS, getActIndexForProgress } from './cinematicTimeline';
import { ApexSoundscape } from './soundscape';

gsap.registerPlugin(ScrollTrigger);

interface CinematicConceptProps {
  qualityMode: QualityMode;
  resolvedQuality: ResolvedQuality;
  onQualityChange: (next: QualityMode) => void;
  viewport: ViewportState;
}

/**
 * Multi-Act Cinematic Fallback for WebGL-disabled devices or LITE performance mode.
 * Mirrors the 6-act narrative direction via curated studio visuals & optical motion rather than a single static image.
 */
function MultiActCinematicFallback({
  activeActIndex,
  scrollProgress,
}: {
  activeActIndex: number;
  scrollProgress: number;
}) {
  const actImages = [
    assetUrl('fallbacks/emergence.png'),
    assetUrl('fallbacks/chrome-chamber.png'),
    assetUrl('fallbacks/liquid-genesis.png'),
    assetUrl('fallbacks/chrome-chamber.png'),
    assetUrl('fallbacks/emergence.png'),
    assetUrl('fallbacks/chrome-chamber.png'),
  ];
  const src = actImages[activeActIndex] ?? actImages[0];
  const scale = 1.0 + Math.sin(scrollProgress * Math.PI) * 0.08;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor: 'var(--obsidian)',
        overflow: 'hidden',
      }}
    >
      <motion.img
        key={src}
        src={src}
        alt={`APEX ${CINEMATIC_ACTS[activeActIndex]?.title ?? 'Cinematic'} studio frame`}
        initial={{ opacity: 0.4 }}
        animate={{ opacity: 1, scale }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center',
          filter: 'contrast(1.04)',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse 78% 72% at 50% 48%, rgba(9,11,14,0) 48%, rgba(9,11,14,0.72) 100%)',
        }}
      />
    </div>
  );
}

export default function CinematicConcept({
  qualityMode,
  resolvedQuality,
  onQualityChange,
  viewport,
}: CinematicConceptProps) {
  const scrollStageRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const introRevealRef = useRef(0.32);
  const introTweenRef = useRef<gsap.core.Tween | null>(null);
  const soundRef = useRef<ApexSoundscape | null>(null);
  const lastActRef = useRef(0);
  const scrollIdleTimerRef = useRef<number | null>(null);

  const [scrollProgressUI, setScrollProgressUI] = useState(0);
  const [activeActIndex, setActiveActIndex] = useState(0);
  const [isIntroPlaying, setIsIntroPlaying] = useState(!viewport.prefersReducedMotion);
  const [isScrolling, setIsScrolling] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [replayToken, setReplayToken] = useState(0);
  const [contextLost, setContextLost] = useState(false);

  const { progress: loadProgress, active: loadActive } = useProgress();
  const isLoaded = !loadActive && loadProgress >= 99;

  // Clean up optional Web Audio soundscape on unmount
  useEffect(() => {
    return () => {
      soundRef.current?.dispose();
      soundRef.current = null;
    };
  }, []);

  // Swift 2.2s opening light-wake choreography (never locks or hides the Porsche)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    scrollProgressRef.current = 0;
    setScrollProgressUI(0);
    setActiveActIndex(0);
    lastActRef.current = 0;

    introTweenRef.current?.kill();

    if (viewport.prefersReducedMotion) {
      introRevealRef.current = 1;
      setIsIntroPlaying(false);
      return;
    }

    introRevealRef.current = 0.28;
    setIsIntroPlaying(true);

    const tween = gsap.to(introRevealRef, {
      current: 1,
      duration: 2.2,
      ease: 'power2.out',
      onComplete: () => {
        setIsIntroPlaying(false);
      },
    });
    introTweenRef.current = tween;

    return () => {
      tween.kill();
    };
  }, [replayToken, viewport.prefersReducedMotion]);

  const handleSkipIntro = useCallback(() => {
    introTweenRef.current?.kill();
    introRevealRef.current = 1;
    setIsIntroPlaying(false);
  }, []);

  // Native ScrollTrigger driving exact 1:1 normalized 0..1 cinematic timeline (zero scroll hijacking)
  useEffect(() => {
    const stageEl = scrollStageRef.current;
    if (!stageEl) return;

    const trigger = ScrollTrigger.create({
      trigger: stageEl,
      start: 0,
      end: () => Math.max(1, stageEl.scrollHeight - window.innerHeight),
      scrub: 0.65,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = self.progress;
        const prev = scrollProgressRef.current;
        scrollProgressRef.current = p;

        // If user starts scrolling during intro, seamlessly complete opening wake
        if (p > 0.015 && introRevealRef.current < 1) {
          introTweenRef.current?.kill();
          introRevealRef.current = 1;
          setIsIntroPlaying(false);
        }

        setScrollProgressUI(p);

        const nextAct = getActIndexForProgress(p);
        if (nextAct !== lastActRef.current) {
          lastActRef.current = nextAct;
          setActiveActIndex(nextAct);
          soundRef.current?.triggerActAccent(nextAct);
        }

        soundRef.current?.updateMotion(p, p - prev);

        setIsScrolling(true);
        if (scrollIdleTimerRef.current !== null) {
          window.clearTimeout(scrollIdleTimerRef.current);
        }
        scrollIdleTimerRef.current = window.setTimeout(() => {
          setIsScrolling(false);
        }, 280);
      },
    });

    const refreshId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(refreshId);
      trigger.kill();
      if (scrollIdleTimerRef.current !== null) {
        window.clearTimeout(scrollIdleTimerRef.current);
      }
    };
  }, [viewport.width, viewport.height]);

  const jumpToAct = useCallback((actIndex: number) => {
    const stageEl = scrollStageRef.current;
    const act = CINEMATIC_ACTS[actIndex];
    if (!stageEl || !act) return;
    const maxScroll = Math.max(1, stageEl.scrollHeight - window.innerHeight);
    const targetTop = Math.round(maxScroll * act.jumpTarget);
    window.scrollTo({
      top: targetTop,
      behavior: viewport.prefersReducedMotion ? 'auto' : 'smooth',
    });
  }, [viewport.prefersReducedMotion]);

  const handleReplay = useCallback(() => {
    setReplayToken((n) => n + 1);
  }, []);

  const handleToggleSound = useCallback(() => {
    if (!soundRef.current) {
      soundRef.current = new ApexSoundscape();
    }
    if (soundEnabled) {
      soundRef.current.disable();
      setSoundEnabled(false);
    } else {
      const started = soundRef.current.enable();
      setSoundEnabled(started);
    }
  }, [soundEnabled]);

  // Accessible keyboard shortcuts: keys 1..6 jump to Acts, ArrowDown/Up step acts, M toggles sound
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key >= '1' && e.key <= '6') {
        jumpToAct(Number(e.key) - 1);
      } else if (e.key === 'm' || e.key === 'M') {
        handleToggleSound();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [jumpToAct, handleToggleSound]);

  const useFallback = resolvedQuality.useCinematicFallback || contextLost;

  return (
    <main
      ref={scrollStageRef}
      style={{
        position: 'relative',
        width: '100%',
        // Generous native scroll distance across 6 cinematic acts (tuned slightly tighter on mobile)
        height: viewport.isMobile ? '680dvh' : '780dvh',
        backgroundColor: 'var(--obsidian)',
      }}
    >
      {/* Persistent Minimal Lab Chrome + 6-Act Navigation Rail */}
      <CinematicHUD
        activeActIndex={activeActIndex}
        scrollProgress={scrollProgressUI}
        qualityMode={qualityMode}
        resolvedQuality={resolvedQuality}
        onQualityChange={onQualityChange}
        onJumpToAct={jumpToAct}
        onReplay={handleReplay}
        onSkipIntro={handleSkipIntro}
        isIntroPlaying={isIntroPlaying}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        viewport={viewport}
        loadingProgress={loadProgress}
        isLoaded={isLoaded}
      />

      {/* Pinned Full-Viewport 3D Cinematography Stage */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1,
          backgroundColor: 'var(--obsidian)',
        }}
      >
        {useFallback ? (
          <MultiActCinematicFallback
            activeActIndex={activeActIndex}
            scrollProgress={scrollProgressUI}
          />
        ) : (
          <SceneCanvas
            conceptId="emergence"
            quality={resolvedQuality}
            cameraPosition={viewport.isMobile ? [0.22, 1.42, 8.45] : [0.28, 1.12, 5.45]}
            cameraFov={viewport.isMobile ? 45 : 34}
            toneMappingExposure={1.16}
            backgroundColor="#090B0E"
            onContextLost={() => setContextLost(true)}
          >
            <CinematicScene
              quality={resolvedQuality}
              viewport={viewport}
              scrollProgressRef={scrollProgressRef}
              introRevealRef={introRevealRef}
              isIntroPlaying={isIntroPlaying}
              isScrolling={isScrolling}
            />
          </SceneCanvas>
        )}
      </div>

      {/* Six Bespoke Per-Act Editorial Typography Compositions */}
      <CinematicTypography
        activeActIndex={activeActIndex}
        scrollProgress={scrollProgressUI}
        viewport={viewport}
      />

      {/* Subtle Bottom Gradient Veil ensuring editorial legibility without heavy glass panels */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          height: viewport.isMobile ? 210 : 180,
          zIndex: 10,
          pointerEvents: 'none',
          background:
            'linear-gradient(0deg, rgba(9, 11, 14, 0.88) 0%, rgba(9, 11, 14, 0.34) 55%, rgba(9, 11, 14, 0) 100%)',
        }}
      />
    </main>
  );
}
