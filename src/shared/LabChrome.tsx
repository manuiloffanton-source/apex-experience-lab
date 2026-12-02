import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { RotateCcw, Activity, SlidersHorizontal, ArrowLeft } from 'lucide-react';
import { QualityMode, ResolvedQuality } from '../core/quality';
import { telemetryStore, TelemetrySnapshot } from '../core/telemetry';
import { ViewportState } from '../core/useViewport';

interface LabChromeProps {
  conceptCode: 'A' | 'B' | 'C' | 'D';
  conceptTitle: string;
  qualityMode: QualityMode;
  resolvedQuality: ResolvedQuality;
  onQualityChange: (next: QualityMode) => void;
  onReplay: () => void;
  viewport: ViewportState;
  loadingProgress?: number;
  isLoaded?: boolean;
}

const CONCEPTS = [
  { code: 'A', label: 'EMERGENCE', path: '/emergence' },
  { code: 'B', label: 'LIQUID', path: '/liquid-genesis' },
  { code: 'C', label: 'CHAMBER', path: '/chrome-chamber' },
  { code: 'D', label: 'CINEMATIC', path: '/cinematic' },
] as const;

const QUALITY_ORDER: QualityMode[] = ['auto', 'high', 'balanced', 'lite'];

export function LabChrome({
  conceptCode,
  conceptTitle,
  qualityMode,
  resolvedQuality,
  onQualityChange,
  onReplay,
  viewport,
  loadingProgress = 100,
  isLoaded = true,
}: LabChromeProps) {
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
    const next = QUALITY_ORDER[(idx + 1) % QUALITY_ORDER.length];
    onQualityChange(next);
  };

  return (
    <>
      {/* Top persistent architectural lab bar */}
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
          paddingTop: 'max(14px, var(--safe-top))',
          paddingBottom: 14,
          paddingLeft: 'max(16px, var(--safe-left))',
          paddingRight: 'max(16px, var(--safe-right))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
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
            gap: 10,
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
              / LAB 01 · {conceptCode}
            </span>
          )}
        </Link>

        {/* Center: Quick Concept Switcher */}
        <nav
          aria-label="Experience Lab concepts"
          style={{
            pointerEvents: 'auto',
            display: 'flex',
            alignItems: 'center',
            border: '1px solid var(--hairline)',
            background: 'rgba(9, 11, 14, 0.76)',
          }}
        >
          {CONCEPTS.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.code}
                to={item.path}
                style={{
                  position: 'relative',
                  padding: viewport.isMobile ? '8px 12px' : '8px 16px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10,
                  letterSpacing: '0.18em',
                  color: active ? 'var(--obsidian)' : 'var(--chrome)',
                  background: active ? 'var(--ice-white)' : 'transparent',
                  transition: 'background 0.25s ease, color 0.25s ease',
                  borderRight:
                    item.code !== 'D' ? '1px solid var(--hairline)' : 'none',
                  whiteSpace: 'nowrap',
                }}
              >
                {viewport.isMobile ? item.code : `${item.code} · ${item.label}`}
              </Link>
            );
          })}
        </nav>

        {/* Right: Replay, Quality, Telemetry */}
        <div
          style={{
            pointerEvents: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: viewport.isMobile ? 6 : 8,
          }}
        >
          <button
            type="button"
            onClick={onReplay}
            title="Replay intro sequence"
            aria-label="Replay intro sequence"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: viewport.isMobile ? '8px 9px' : '8px 12px',
              border: '1px solid var(--hairline)',
              background: 'rgba(9, 11, 14, 0.72)',
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              letterSpacing: '0.16em',
              color: 'var(--ice-white)',
            }}
          >
            <RotateCcw size={12} strokeWidth={1.6} />
            {!viewport.isMobile && <span>REPLAY</span>}
          </button>

          <button
            type="button"
            onClick={cycleQuality}
            title={`Graphics quality: ${qualityMode.toUpperCase()} (${resolvedQuality.effectiveTier.toUpperCase()})`}
            aria-label="Switch graphics quality"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: viewport.isMobile ? '8px 9px' : '8px 12px',
              border: '1px solid var(--hairline)',
              background: 'rgba(9, 11, 14, 0.72)',
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              letterSpacing: '0.16em',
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

          {!viewport.isMobile && (
            <button
              type="button"
              onClick={() => setShowTelemetry((prev) => !prev)}
              title="Toggle live WebGL telemetry"
              aria-label="Toggle live WebGL telemetry"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '8px 10px',
                border: `1px solid ${showTelemetry ? 'var(--ice-white)' : 'var(--hairline)'}`,
                background: showTelemetry
                  ? 'rgba(243, 245, 247, 0.1)'
                  : 'rgba(9, 11, 14, 0.72)',
                fontFamily: 'var(--font-mono)',
                fontSize: 10,
                letterSpacing: '0.14em',
                color: showTelemetry ? 'var(--ice-white)' : 'var(--titanium)',
              }}
            >
              <Activity size={12} strokeWidth={1.6} />
            </button>
          )}
        </div>
      </motion.header>

      {/* Non-blocking micro asset stream indicator (never blocks UI interaction) */}
      <AnimatePresence>
        {!isLoaded && !resolvedQuality.useCinematicFallback && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            style={{
              position: 'fixed',
              top: 'calc(max(14px, var(--safe-top)) + 44px)',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 35,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '6px 14px',
              background: 'rgba(9, 11, 14, 0.85)',
              border: '1px solid var(--hairline)',
              pointerEvents: 'none',
            }}
          >
            <span className="mono-label" style={{ color: 'var(--chrome)' }}>
              CALIBRATING {conceptTitle} · {Math.round(loadingProgress)}%
            </span>
          </motion.div>
        )}
      </AnimatePresence>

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
              top: 'calc(max(14px, var(--safe-top)) + 50px)',
              right: 'max(16px, var(--safe-right))',
              zIndex: 45,
              padding: '12px 14px',
              background: 'rgba(9, 11, 14, 0.9)',
              border: '1px solid var(--hairline-strong)',
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              letterSpacing: '0.14em',
              color: 'var(--chrome)',
              minWidth: 210,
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
