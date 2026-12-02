import { ReactNode, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react';
import {
  Activity,
  ArrowLeft,
  FastForward,
  RotateCcw,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { QualityMode, ResolvedQuality } from '../../core/quality';
import { telemetryStore, TelemetrySnapshot } from '../../core/telemetry';
import { ViewportState } from '../../core/useViewport';
import { CINEMATIC_ACTS } from './cinematicTimeline';

interface MagneticControlProps {
  children: ReactNode;
  disabled: boolean;
}

/** Subtle restrained magnetic pull on desktop controls (zero interference on touch / reduced motion) */
function MagneticControl({ children, disabled }: MagneticControlProps) {
  const ref = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 260, damping: 22, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 260, damping: 22, mass: 0.4 });

  if (disabled) return <>{children}</>;

  return (
    <motion.div
      ref={ref}
      style={{ x, y, display: 'inline-flex' }}
      onPointerMove={(e) => {
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const dx = ((e.clientX - (rect.left + rect.width / 2)) / rect.width) * 7;
        const dy = ((e.clientY - (rect.top + rect.height / 2)) / rect.height) * 5;
        rawX.set(dx);
        rawY.set(dy);
      }}
      onPointerLeave={() => {
        rawX.set(0);
        rawY.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

interface CinematicHUDProps {
  activeActIndex: number;
  scrollProgress: number;
  qualityMode: QualityMode;
  resolvedQuality: ResolvedQuality;
  onQualityChange: (next: QualityMode) => void;
  onJumpToAct: (actIndex: number) => void;
  onReplay: () => void;
  onSkipIntro: () => void;
  isIntroPlaying: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  viewport: ViewportState;
  loadingProgress: number;
  isLoaded: boolean;
}

const CONCEPTS = [
  { code: 'A', label: 'EMERGENCE', path: '/emergence' },
  { code: 'B', label: 'LIQUID', path: '/liquid-genesis' },
  { code: 'C', label: 'CHAMBER', path: '/chrome-chamber' },
  { code: 'D', label: 'CINEMATIC', path: '/cinematic' },
] as const;

const QUALITY_ORDER: QualityMode[] = ['auto', 'high', 'balanced', 'lite'];

export function CinematicHUD({
  activeActIndex,
  scrollProgress,
  qualityMode,
  resolvedQuality,
  onQualityChange,
  onJumpToAct,
  onReplay,
  onSkipIntro,
  isIntroPlaying,
  soundEnabled,
  onToggleSound,
  viewport,
  loadingProgress,
  isLoaded,
}: CinematicHUDProps) {
  const location = useLocation();
  const [showTelemetry, setShowTelemetry] = useState(false);
  const [telemetry, setTelemetry] = useState<TelemetrySnapshot>(() =>
    telemetryStore.getSnapshot()
  );

  useEffect(() => {
    if (!showTelemetry) return;
    return telemetryStore.subscribe(setTelemetry);
  }, [showTelemetry]);

  const cycleQuality = () => {
    const idx = QUALITY_ORDER.indexOf(qualityMode);
    onQualityChange(QUALITY_ORDER[(idx + 1) % QUALITY_ORDER.length]);
  };

  const disableMagnetic = viewport.isTouch || viewport.isMobile || viewport.prefersReducedMotion;
  const activeAct = CINEMATIC_ACTS[activeActIndex] ?? CINEMATIC_ACTS[0];

  return (
    <>
      {/* Top Minimal Architectural Bar */}
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 40,
          paddingTop: 'max(12px, var(--safe-top))',
          paddingBottom: 14,
          paddingLeft: 'max(16px, var(--safe-left))',
          paddingRight: 'max(16px, var(--safe-right))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          background:
            'linear-gradient(180deg, rgba(9, 11, 14, 0.88) 0%, rgba(9, 11, 14, 0.42) 68%, rgba(9, 11, 14, 0) 100%)',
          pointerEvents: 'none',
        }}
      >
        {/* Left: APEX Lab Return */}
        <Link
          to="/"
          aria-label="Return to APEX Experience Lab index"
          style={{
            pointerEvents: 'auto',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 9,
            padding: '6px 0',
          }}
        >
          <ArrowLeft size={14} strokeWidth={1.5} color="var(--chrome)" />
          <span
            className="display-title"
            style={{
              fontSize: viewport.isMobile ? 13 : 15,
              letterSpacing: '0.32em',
              fontWeight: 500,
            }}
          >
            APEX
          </span>
          {!viewport.isMobile && (
            <span className="mono-label" style={{ opacity: 0.72 }}>
              / PHASE 02 · D
            </span>
          )}
        </Link>

        {/* Center: Concept Switcher A / B / C / D */}
        <nav
          aria-label="Experience Lab concepts"
          style={{
            pointerEvents: 'auto',
            display: 'flex',
            alignItems: 'center',
            border: '1px solid var(--hairline)',
            background: 'rgba(9, 11, 14, 0.78)',
          }}
        >
          {CONCEPTS.map((item, idx) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.code}
                to={item.path}
                style={{
                  padding: viewport.isMobile ? '7px 10px' : '8px 13px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10,
                  letterSpacing: '0.16em',
                  color: active ? 'var(--obsidian)' : 'var(--chrome)',
                  background: active ? 'var(--ice-white)' : 'transparent',
                  transition: 'background 0.25s ease, color 0.25s ease',
                  borderRight:
                    idx < CONCEPTS.length - 1 ? '1px solid var(--hairline)' : 'none',
                  whiteSpace: 'nowrap',
                }}
              >
                {viewport.isMobile ? item.code : `${item.code} · ${item.label}`}
              </Link>
            );
          })}
        </nav>

        {/* Right: Skip Intro, Sound, Replay, Quality, Telemetry */}
        <div
          style={{
            pointerEvents: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: viewport.isMobile ? 5 : 7,
          }}
        >
          <AnimatePresence>
            {isIntroPlaying && scrollProgress < 0.04 && (
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                onClick={onSkipIntro}
                aria-label="Skip cinematic intro"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: viewport.isMobile ? '7px 8px' : '8px 11px',
                  border: '1px solid var(--hairline-strong)',
                  background: 'rgba(243, 245, 247, 0.1)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10,
                  letterSpacing: '0.14em',
                  color: 'var(--ice-white)',
                }}
              >
                <FastForward size={11} strokeWidth={1.6} />
                {!viewport.isMobile && <span>SKIP</span>}
              </motion.button>
            )}
          </AnimatePresence>

          <MagneticControl disabled={disableMagnetic}>
            <button
              type="button"
              onClick={onToggleSound}
              title={soundEnabled ? 'Mute ambient soundscape' : 'Enable optional ambient soundscape'}
              aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
              aria-pressed={soundEnabled}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: viewport.isMobile ? '7px 8px' : '8px 11px',
                border: `1px solid ${soundEnabled ? 'var(--ice-white)' : 'var(--hairline)'}`,
                background: soundEnabled
                  ? 'rgba(243, 245, 247, 0.12)'
                  : 'rgba(9, 11, 14, 0.72)',
                fontFamily: 'var(--font-mono)',
                fontSize: 10,
                letterSpacing: '0.14em',
                color: soundEnabled ? 'var(--ice-white)' : 'var(--titanium)',
              }}
            >
              {soundEnabled ? <Volume2 size={12} strokeWidth={1.6} /> : <VolumeX size={12} strokeWidth={1.6} />}
              {!viewport.isMobile && <span>{soundEnabled ? 'SOUND' : 'MUTE'}</span>}
            </button>
          </MagneticControl>

          <MagneticControl disabled={disableMagnetic}>
            <button
              type="button"
              onClick={onReplay}
              title="Restart film from Act 01"
              aria-label="Restart film"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: viewport.isMobile ? '7px 8px' : '8px 11px',
                border: '1px solid var(--hairline)',
                background: 'rgba(9, 11, 14, 0.72)',
                fontFamily: 'var(--font-mono)',
                fontSize: 10,
                letterSpacing: '0.14em',
                color: 'var(--ice-white)',
              }}
            >
              <RotateCcw size={12} strokeWidth={1.6} />
              {!viewport.isMobile && <span>REPLAY</span>}
            </button>
          </MagneticControl>

          <MagneticControl disabled={disableMagnetic}>
            <button
              type="button"
              onClick={cycleQuality}
              title={`Graphics quality: ${qualityMode.toUpperCase()} (${resolvedQuality.effectiveTier.toUpperCase()})`}
              aria-label="Switch graphics quality"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: viewport.isMobile ? '7px 8px' : '8px 11px',
                border: '1px solid var(--hairline)',
                background: 'rgba(9, 11, 14, 0.72)',
                fontFamily: 'var(--font-mono)',
                fontSize: 10,
                letterSpacing: '0.14em',
                color:
                  resolvedQuality.effectiveTier === 'lite'
                    ? 'var(--ice-white)'
                    : 'var(--chrome)',
              }}
            >
              <SlidersHorizontal size={12} strokeWidth={1.6} />
              {!viewport.isMobile && (
                <span>
                  {qualityMode === 'auto'
                    ? `AUTO·${
                        resolvedQuality.effectiveTier === 'balanced'
                          ? 'BAL'
                          : resolvedQuality.effectiveTier.toUpperCase()
                      }`
                    : qualityMode.toUpperCase()}
                </span>
              )}
            </button>
          </MagneticControl>

          {!viewport.isMobile && (
            <button
              type="button"
              onClick={() => setShowTelemetry((prev) => !prev)}
              title="Toggle live WebGL telemetry"
              aria-label="Toggle live WebGL telemetry"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '8px 10px',
                border: `1px solid ${showTelemetry ? 'var(--ice-white)' : 'var(--hairline)'}`,
                background: showTelemetry
                  ? 'rgba(243, 245, 247, 0.1)'
                  : 'rgba(9, 11, 14, 0.72)',
                color: showTelemetry ? 'var(--ice-white)' : 'var(--titanium)',
              }}
            >
              <Activity size={12} strokeWidth={1.6} />
            </button>
          )}
        </div>
      </motion.header>

      {/* Non-blocking micro asset loader (user can scroll & navigate immediately) */}
      <AnimatePresence>
        {!isLoaded && !resolvedQuality.useCinematicFallback && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            style={{
              position: 'fixed',
              top: 'calc(max(12px, var(--safe-top)) + 44px)',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 38,
              padding: '5px 14px',
              background: 'rgba(9, 11, 14, 0.86)',
              border: '1px solid var(--hairline)',
              pointerEvents: 'none',
            }}
          >
            <span className="mono-label" style={{ color: 'var(--chrome)' }}>
              LOADING PORSCHE 911 TURBO S · {Math.round(loadingProgress)}%
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Right-Edge Vertical 6-Act Chapter Navigation Rail */}
      {!viewport.isMobile && (
        <aside
          aria-label="Cinematic act navigation"
          style={{
            position: 'fixed',
            right: 'max(22px, var(--safe-right))',
            top: '50%',
            transform: 'translateY(-50%)',
            zIndex: 35,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: 10,
          }}
        >
          <div
            className="mono-label"
            style={{
              fontSize: 8.5,
              writingMode: 'vertical-rl',
              transform: 'rotate(180deg)',
              color: 'var(--ice-white)',
              opacity: 0.78,
              marginBottom: 8,
              textShadow: '0 1px 10px rgba(9, 11, 14, 0.95)',
            }}
          >
            {activeAct.lens}
          </div>

          <div
            className="mono-label"
            style={{
              fontSize: 9,
              color: 'var(--ice-white)',
              textShadow: '0 1px 10px rgba(9, 11, 14, 0.95)',
            }}
          >
            {String(Math.round(scrollProgress * 100)).padStart(2, '0')}%
          </div>

          <div
            style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
              paddingRight: 10,
              borderRight: '1px solid var(--hairline)',
            }}
          >
            {/* Animated narrative progress fill bar */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: 0,
                right: -1,
                width: 2,
                height: `${Math.max(4, scrollProgress * 100)}%`,
                background: 'var(--ice-white)',
                transition: 'height 80ms linear',
              }}
            />

            {CINEMATIC_ACTS.map((act) => {
              const isActive = act.index === activeActIndex;
              return (
                <button
                  key={act.code}
                  type="button"
                  onClick={() => onJumpToAct(act.index)}
                  aria-current={isActive ? 'step' : undefined}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '4px 0',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 9,
                    letterSpacing: '0.18em',
                    color: isActive ? 'var(--ice-white)' : 'var(--titanium)',
                    opacity: isActive ? 1 : 0.72,
                    transition: 'color 0.25s ease, opacity 0.25s ease',
                  }}
                >
                  <span>0{act.index + 1}</span>
                </button>
              );
            })}
          </div>
        </aside>
      )}

      {/* Mobile Compact Bottom 6-Act Chapter Deck (Thumb-Friendly, Safe-Area Aware) */}
      {viewport.isMobile && (
        <nav
          aria-label="Mobile act navigation"
          style={{
            position: 'fixed',
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 35,
            paddingLeft: 'max(14px, var(--safe-left))',
            paddingRight: 'max(14px, var(--safe-right))',
            paddingBottom: 'max(14px, var(--safe-bottom))',
            paddingTop: 12,
            background:
              'linear-gradient(0deg, rgba(9, 11, 14, 0.96) 0%, rgba(9, 11, 14, 0.72) 72%, rgba(9, 11, 14, 0) 100%)',
          }}
        >
          {/* Razor-thin progress bar */}
          <div
            style={{
              width: '100%',
              height: 2,
              background: 'var(--graphite)',
              marginBottom: 8,
            }}
          >
            <div
              style={{
                width: `${Math.round(scrollProgress * 100)}%`,
                height: '100%',
                background: 'var(--ice-white)',
              }}
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(6, 1fr)',
              border: '1px solid var(--hairline)',
              background: 'rgba(9, 11, 14, 0.82)',
            }}
          >
            {CINEMATIC_ACTS.map((act) => {
              const isActive = act.index === activeActIndex;
              return (
                <button
                  key={act.code}
                  type="button"
                  onClick={() => onJumpToAct(act.index)}
                  aria-label={`Jump to ${act.code} ${act.title}`}
                  style={{
                    padding: '9px 2px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 9.5,
                    letterSpacing: '0.12em',
                    color: isActive ? 'var(--obsidian)' : 'var(--chrome)',
                    background: isActive ? 'var(--ice-white)' : 'transparent',
                    borderRight: act.index < 5 ? '1px solid var(--hairline)' : 'none',
                    transition: 'background 0.2s ease, color 0.2s ease',
                  }}
                >
                  0{act.index + 1}
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Live Measured Telemetry HUD (on-demand) */}
      <AnimatePresence>
        {showTelemetry && (
          <motion.aside
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            style={{
              position: 'fixed',
              top: 'calc(max(12px, var(--safe-top)) + 52px)',
              right: 'max(16px, var(--safe-right))',
              zIndex: 45,
              padding: '12px 14px',
              background: 'rgba(9, 11, 14, 0.92)',
              border: '1px solid var(--hairline-strong)',
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              letterSpacing: '0.14em',
              color: 'var(--chrome)',
              minWidth: 215,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 8,
                paddingBottom: 6,
                borderBottom: '1px solid var(--hairline)',
                color: 'var(--ice-white)',
              }}
            >
              <span>LIVE TELEMETRY</span>
              <span>{resolvedQuality.effectiveTier.toUpperCase()}</span>
            </div>
            <div style={{ display: 'grid', rowGap: 4 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--titanium)' }}>FPS</span>
                <span>{telemetry.fps || '—'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--titanium)' }}>FRAME TIME</span>
                <span>{telemetry.frameTimeMs ? `${telemetry.frameTimeMs} ms` : '—'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--titanium)' }}>DRAW CALLS</span>
                <span>{telemetry.drawCalls}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--titanium)' }}>TRIANGLES</span>
                <span>{telemetry.triangles.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--titanium)' }}>GEO / TEX</span>
                <span>
                  {telemetry.geometries} / {telemetry.textures}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--titanium)' }}>DPR</span>
                <span>{telemetry.dpr}x</span>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
