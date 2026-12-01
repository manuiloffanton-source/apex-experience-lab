import { useCallback, useState } from 'react';
import { motion } from 'motion/react';
import { Pause, Play } from 'lucide-react';
import { useProgress } from '@react-three/drei';
import { SceneCanvas } from '../../shared/SceneCanvas';
import { LabChrome } from '../../shared/LabChrome';
import {
  CHAMBER_ANGLES,
  ChamberAngleId,
  ChromeChamberScene,
} from './ChromeChamberScene';
import { QualityMode, ResolvedQuality } from '../../core/quality';
import { ViewportState } from '../../core/useViewport';

interface ChromeChamberConceptProps {
  qualityMode: QualityMode;
  resolvedQuality: ResolvedQuality;
  onQualityChange: (next: QualityMode) => void;
  viewport: ViewportState;
}

export default function ChromeChamberConcept({
  qualityMode,
  resolvedQuality,
  onQualityChange,
  viewport,
}: ChromeChamberConceptProps) {
  const [activeAngle, setActiveAngle] = useState<ChamberAngleId>('hero');
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [replayToken, setReplayToken] = useState(0);

  const { progress, active } = useProgress();
  const isLoaded = !active && progress >= 99;

  const currentPreset =
    CHAMBER_ANGLES.find((a) => a.id === activeAngle) ?? CHAMBER_ANGLES[0];

  const handleReplay = useCallback(() => {
    setActiveAngle('hero');
    setAutoOrbit(true);
    setReplayToken((n) => n + 1);
  }, []);

  const handleUserInteract = useCallback(() => {
    setAutoOrbit(false);
  }, []);

  return (
    <main
      style={{
        position: 'relative',
        width: '100vw',
        height: '100dvh',
        overflow: 'hidden',
        backgroundColor: 'var(--obsidian)',
      }}
    >
      <LabChrome
        conceptCode="C"
        conceptTitle="CHROME CHAMBER"
        qualityMode={qualityMode}
        resolvedQuality={resolvedQuality}
        onQualityChange={onQualityChange}
        onReplay={handleReplay}
        viewport={viewport}
        loadingProgress={progress}
        isLoaded={isLoaded}
      />

      {/* Full-Bleed Architectural Gallery Canvas */}
      <div style={{ position: 'absolute', inset: 0 }}>
        <SceneCanvas
          conceptId="chrome-chamber"
          quality={resolvedQuality}
          cameraPosition={
            viewport.isMobile ? currentPreset.mobilePos : currentPreset.desktopPos
          }
          cameraFov={
            viewport.isMobile ? currentPreset.mobileFov : currentPreset.desktopFov
          }
          toneMappingExposure={1.12}
          backgroundColor="#090B0E"
        >
          <ChromeChamberScene
            quality={resolvedQuality}
            viewport={viewport}
            activeAngle={activeAngle}
            autoOrbit={autoOrbit}
            replayToken={replayToken}
            onUserInteract={handleUserInteract}
          />
        </SceneCanvas>
      </div>

      {/* Bottom Architectural Camera Deck (Touch-First, Zero Hover Requirement) */}
      <motion.section
        aria-label="Concept C Chrome Chamber Camera Deck"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 30,
          paddingLeft: 'max(20px, var(--safe-left))',
          paddingRight: 'max(20px, var(--safe-right))',
          paddingBottom: 'max(20px, var(--safe-bottom))',
          paddingTop: 28,
          background:
            'linear-gradient(0deg, rgba(9, 11, 14, 0.94) 0%, rgba(9, 11, 14, 0.52) 64%, rgba(9, 11, 14, 0) 100%)',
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
          <div>
            <div className="mono-label" style={{ marginBottom: 6 }}>
              CONCEPT C · 03 / 03 — {currentPreset.lens} ·{' '}
              {autoOrbit ? 'ORBIT ACTIVE' : 'MANUAL INSPECT'}
            </div>
            <h1
              className="display-title"
              style={{
                fontSize: viewport.isMobile ? 20 : 28,
                letterSpacing: '0.24em',
                marginBottom: 6,
              }}
            >
              THE CHROME CHAMBER
            </h1>
            {!viewport.isMobile && (
              <p
                style={{
                  fontSize: 12,
                  color: 'var(--chrome)',
                  opacity: 0.74,
                  maxWidth: 420,
                  lineHeight: 1.55,
                }}
              >
                Brutalist dark concrete vault with recessed skylight baffles and
                calibrated obsidian reflections. Drag to orbit or select a
                curated architectural camera axis.
              </p>
            )}
          </div>

          {/* Curated Camera Axis Bar + Orbit Toggle */}
          <div
            style={{
              pointerEvents: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <span className="mono-label">
                {viewport.isTouch ? 'DRAG TO ORBIT · PINCH ZOOM' : 'DRAG TO ORBIT · SCROLL ZOOM'}
              </span>
              <button
                type="button"
                onClick={() => setAutoOrbit((prev) => !prev)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '5px 10px',
                  border: '1px solid var(--hairline)',
                  background: autoOrbit ? 'rgba(243, 245, 247, 0.1)' : 'rgba(9, 11, 14, 0.72)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10,
                  letterSpacing: '0.16em',
                  color: autoOrbit ? 'var(--ice-white)' : 'var(--titanium)',
                }}
              >
                {autoOrbit ? <Pause size={10} /> : <Play size={10} />}
                <span>{autoOrbit ? 'ORBIT ON' : 'ORBIT OFF'}</span>
              </button>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(5, 1fr)',
                border: '1px solid var(--hairline)',
                background: 'rgba(9, 11, 14, 0.8)',
              }}
            >
              {CHAMBER_ANGLES.map((angle, idx) => {
                const isActive = angle.id === activeAngle;
                return (
                  <button
                    key={angle.id}
                    type="button"
                    onClick={() => setActiveAngle(angle.id)}
                    style={{
                      padding: viewport.isMobile ? '10px 4px' : '9px 14px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: 10,
                      letterSpacing: viewport.isMobile ? '0.08em' : '0.14em',
                      color: isActive ? 'var(--obsidian)' : 'var(--chrome)',
                      background: isActive ? 'var(--ice-white)' : 'transparent',
                      borderRight:
                        idx < CHAMBER_ANGLES.length - 1
                          ? '1px solid var(--hairline)'
                          : 'none',
                      transition: 'background 0.25s ease, color 0.25s ease',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {viewport.isMobile ? angle.shortLabel : angle.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </motion.section>
    </main>
  );
}
