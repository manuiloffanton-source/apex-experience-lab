import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import { useProgress } from '@react-three/drei';
import { SceneCanvas } from '../../shared/SceneCanvas';
import { LabChrome } from '../../shared/LabChrome';
import { LiquidGenesisScene } from './LiquidGenesisScene';
import { QualityMode, ResolvedQuality } from '../../core/quality';
import { ViewportState } from '../../core/useViewport';

gsap.registerPlugin(ScrollTrigger);

interface LiquidGenesisConceptProps {
  qualityMode: QualityMode;
  resolvedQuality: ResolvedQuality;
  onQualityChange: (next: QualityMode) => void;
  viewport: ViewportState;
}

const CHAPTERS = [
  {
    id: 'fluid',
    index: '01',
    label: 'FLUID STATE',
    scrollTarget: 0.02,
    headline: 'LIQUID GENESIS',
    caption:
      'Pure molten chrome under studio tension. Reflections establish curvature before form resolves.',
  },
  {
    id: 'tension',
    index: '02',
    label: 'SPECULAR MATCH',
    scrollTarget: 0.49,
    headline: 'SURFACE TENSION',
    caption:
      'Optical horizon alignment bridges fluid sculpture directly onto clearcoated automotive aluminum.',
  },
  {
    id: 'form',
    index: '03',
    label: 'ENGINEERED FORM',
    scrollTarget: 0.96,
    headline: 'BEYOND THE SURFACE',
    caption:
      'Zero geometric deformation tricks. Continuous reflection language from abstract monolith to finished coachwork.',
  },
] as const;

export default function LiquidGenesisConcept({
  qualityMode,
  resolvedQuality,
  onQualityChange,
  viewport,
}: LiquidGenesisConceptProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const introOffsetRef = useRef(1.4);

  const [progressUI, setProgressUI] = useState(0);
  const [replayToken, setReplayToken] = useState(0);

  const { progress: loadProgress, active: loadActive } = useProgress();
  const isLoaded = !loadActive && loadProgress >= 99;

  // Intro dolly animation on mount & replay
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    scrollProgressRef.current = 0;
    setProgressUI(0);

    if (viewport.prefersReducedMotion) {
      introOffsetRef.current = 0;
      return;
    }

    introOffsetRef.current = 1.6;
    const tween = gsap.to(introOffsetRef, {
      current: 0,
      duration: 2.1,
      ease: 'power3.out',
    });

    return () => {
      tween.kill();
    };
  }, [replayToken, viewport.prefersReducedMotion]);

  // GSAP ScrollTrigger driving the 3-act match cut
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.65,
      onUpdate: (self) => {
        scrollProgressRef.current = self.progress;
        setProgressUI(self.progress);
      },
    });

    return () => {
      trigger.kill();
    };
  }, []);

  const handleReplay = useCallback(() => {
    setReplayToken((n) => n + 1);
  }, []);

  const jumpToChapter = useCallback((ratio: number) => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - window.innerHeight;
    window.scrollTo({
      top: Math.max(0, Math.round(maxScroll * ratio)),
      behavior: 'smooth',
    });
  }, []);

  // Specular horizon optical curtain peak around p = 0.50 (width ~0.075)
  const distFromCut = Math.abs(progressUI - 0.5);
  const matchCutPulse = Math.max(0, 1 - distFromCut / 0.085);
  const curtainIntensity = Math.pow(matchCutPulse, 2.2);

  const activeChapterIndex = progressUI < 0.38 ? 0 : progressUI < 0.66 ? 1 : 2;
  const activeChapter = CHAPTERS[activeChapterIndex];

  return (
    <main
      ref={scrollContainerRef}
      style={{
        position: 'relative',
        width: '100%',
        height: '380dvh',
        backgroundColor: 'var(--obsidian)',
      }}
    >
      <LabChrome
        conceptCode="B"
        conceptTitle="LIQUID GENESIS"
        qualityMode={qualityMode}
        resolvedQuality={resolvedQuality}
        onQualityChange={onQualityChange}
        onReplay={handleReplay}
        viewport={viewport}
        loadingProgress={loadProgress}
        isLoaded={isLoaded}
      />

      {/* Pinned Full-Viewport 3D Stage */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1,
          backgroundColor: 'var(--obsidian)',
        }}
      >
        <SceneCanvas
          conceptId="liquid-genesis"
          quality={resolvedQuality}
          cameraPosition={viewport.isMobile ? [0.35, 1.32, 7.15] : [0.85, 1.24, 4.95]}
          cameraFov={viewport.isMobile ? 44 : 35}
          toneMappingExposure={1.14}
          backgroundColor="#090B0E"
        >
          <LiquidGenesisScene
            quality={resolvedQuality}
            viewport={viewport}
            scrollProgressRef={scrollProgressRef}
            introOffsetRef={introOffsetRef}
          />
        </SceneCanvas>

        {/* Optical Specular Horizon Match-Cut Curtain (strictly monochrome liquid-chrome reflection wipe) */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            opacity: curtainIntensity,
            background:
              'linear-gradient(180deg, rgba(9,11,14,0.92) 0%, rgba(196,203,210,0.28) 44%, rgba(243,245,247,0.94) 50%, rgba(196,203,210,0.28) 56%, rgba(9,11,14,0.92) 100%)',
            transform: `scaleY(${0.12 + curtainIntensity * 0.88})`,
            transition: 'opacity 60ms linear',
          }}
        />
      </div>

      {/* Fixed Editorial HUD & Scroll Choreography Scrubber */}
      <section
        aria-label="Concept B Liquid Genesis Timeline"
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 30,
          paddingLeft: 'max(20px, var(--safe-left))',
          paddingRight: 'max(20px, var(--safe-right))',
          paddingBottom: 'max(20px, var(--safe-bottom))',
          paddingTop: 32,
          background:
            'linear-gradient(0deg, rgba(9, 11, 14, 0.94) 0%, rgba(9, 11, 14, 0.56) 62%, rgba(9, 11, 14, 0) 100%)',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: viewport.isMobile ? 'column' : 'row',
            alignItems: viewport.isMobile ? 'stretch' : 'flex-end',
            justifyContent: 'space-between',
            gap: viewport.isMobile ? 14 : 32,
            maxWidth: 1440,
            margin: '0 auto',
          }}
        >
          {/* Active Chapter Editorial Copy */}
          <motion.div
            key={activeChapter.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            style={{ maxWidth: 440 }}
          >
            <div className="mono-label" style={{ marginBottom: 6 }}>
              CONCEPT B · ACT {activeChapter.index} / 03 — {activeChapter.label}
            </div>
            <h1
              className="display-title"
              style={{
                fontSize: viewport.isMobile ? 20 : 28,
                letterSpacing: '0.24em',
                marginBottom: 6,
              }}
            >
              {activeChapter.headline}
            </h1>
            {!viewport.isMobile && (
              <p
                style={{
                  fontSize: 12,
                  color: 'var(--chrome)',
                  opacity: 0.76,
                  lineHeight: 1.55,
                }}
              >
                {activeChapter.caption}
              </p>
            )}
          </motion.div>

          {/* Progress Rail & Chapter Jump Controls (Touch-friendly) */}
          <div
            style={{
              pointerEvents: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              minWidth: viewport.isMobile ? '100%' : 370,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="mono-label">
                {progressUI < 0.08 ? 'SCROLL TO TRANSITION' : 'MATCH-CUT SEQUENCE'}
              </span>
              <span className="mono-label" style={{ color: 'var(--ice-white)' }}>
                {Math.round(progressUI * 100)}%
              </span>
            </div>

            {/* Razor-thin progress bar with 50% match-cut tick */}
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: 2,
                background: 'var(--graphite)',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: -3,
                  width: 1,
                  height: 8,
                  background: 'var(--titanium)',
                }}
              />
              <div
                style={{
                  width: `${Math.round(progressUI * 100)}%`,
                  height: '100%',
                  background: 'var(--ice-white)',
                }}
              />
            </div>

            {/* Direct Act Selectors */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                border: '1px solid var(--hairline)',
                background: 'rgba(9, 11, 14, 0.78)',
              }}
            >
              {CHAPTERS.map((chap, idx) => {
                const isActive = idx === activeChapterIndex;
                return (
                  <button
                    key={chap.id}
                    type="button"
                    onClick={() => jumpToChapter(chap.scrollTarget)}
                    style={{
                      padding: viewport.isMobile ? '10px 6px' : '9px 10px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: 10,
                      letterSpacing: '0.13em',
                      color: isActive ? 'var(--obsidian)' : 'var(--chrome)',
                      background: isActive ? 'var(--ice-white)' : 'transparent',
                      borderRight: idx < 2 ? '1px solid var(--hairline)' : 'none',
                      transition: 'background 0.25s ease, color 0.25s ease',
                    }}
                  >
                    {chap.index} · {viewport.isMobile ? chap.id.toUpperCase() : chap.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
