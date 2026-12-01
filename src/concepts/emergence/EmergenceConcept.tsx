import { useCallback, useState } from 'react';
import { motion } from 'motion/react';
import { useProgress } from '@react-three/drei';
import { SceneCanvas } from '../../shared/SceneCanvas';
import { LabChrome } from '../../shared/LabChrome';
import { EmergenceScene, LightingStudy } from './EmergenceScene';
import { QualityMode, ResolvedQuality } from '../../core/quality';
import { ViewportState } from '../../core/useViewport';

interface EmergenceConceptProps {
  qualityMode: QualityMode;
  resolvedQuality: ResolvedQuality;
  onQualityChange: (next: QualityMode) => void;
  viewport: ViewportState;
}

const STUDIES: { id: LightingStudy; label: string }[] = [
  { id: 'silhouette', label: 'SILHOUETTE' },
  { id: 'sweep', label: 'OVERHEAD SWEEP' },
  { id: 'studio', label: 'FULL STUDIO' },
];

export default function EmergenceConcept({
  qualityMode,
  resolvedQuality,
  onQualityChange,
  viewport,
}: EmergenceConceptProps) {
  const [replayToken, setReplayToken] = useState(0);
  const [introDone, setIntroDone] = useState(false);
  const [lightingStudy, setLightingStudy] = useState<LightingStudy>('sweep');
  const [manualSweep, setManualSweep] = useState(0.05);
  const [isDraggingSweep, setIsDraggingSweep] = useState(false);

  const { progress, active } = useProgress();
  const isLoaded = !active && progress >= 99;

  const handleReplay = useCallback(() => {
    setIntroDone(false);
    setLightingStudy('sweep');
    setManualSweep(0.05);
    setReplayToken((n) => n + 1);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setIntroDone(true);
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
        conceptCode="A"
        conceptTitle="EMERGENCE"
        qualityMode={qualityMode}
        resolvedQuality={resolvedQuality}
        onQualityChange={onQualityChange}
        onReplay={handleReplay}
        viewport={viewport}
        loadingProgress={progress}
        isLoaded={isLoaded}
      />

      {/* Full-bleed 3D Studio Viewport */}
      <div style={{ position: 'absolute', inset: 0 }}>
        <SceneCanvas
          conceptId="emergence"
          quality={resolvedQuality}
          cameraPosition={viewport.isMobile ? [4.45, 1.75, 7.15] : [4.18, 1.18, 4.98]}
          cameraFov={viewport.isMobile ? 44 : 34}
          toneMappingExposure={1.12}
          backgroundColor="#090B0E"
        >
          <EmergenceScene
            quality={resolvedQuality}
            viewport={viewport}
            replayToken={replayToken}
            lightingStudy={lightingStudy}
            manualSweep={manualSweep}
            isUserSweeping={isDraggingSweep}
            onIntroComplete={handleIntroComplete}
          />
        </SceneCanvas>
      </div>

      {/* Editorial Lower Composition — Non-intrusive, Touch-First on Mobile */}
      <motion.section
        aria-label="Concept A Emergence Controls"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: introDone ? 1 : 0.45, y: 0 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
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
            'linear-gradient(0deg, rgba(9, 11, 14, 0.92) 0%, rgba(9, 11, 14, 0.55) 62%, rgba(9, 11, 14, 0) 100%)',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: viewport.isMobile ? 'column' : 'row',
            alignItems: viewport.isMobile ? 'stretch' : 'flex-end',
            justifyContent: 'space-between',
            gap: viewport.isMobile ? 16 : 32,
            maxWidth: 1440,
            margin: '0 auto',
          }}
        >
          {/* Editorial Title & Spec */}
          <div style={{ pointerEvents: 'none' }}>
            <div className="mono-label" style={{ marginBottom: 6 }}>
              CONCEPT A · 01 / 03 — LIGHT STUDY
            </div>
            <h1
              className="display-title"
              style={{
                fontSize: viewport.isMobile ? 22 : 30,
                letterSpacing: '0.26em',
                marginBottom: 6,
              }}
            >
              EMERGENCE
            </h1>
            {!viewport.isMobile && (
              <p
                style={{
                  fontSize: 12,
                  color: 'var(--chrome)',
                  opacity: 0.72,
                  maxWidth: 400,
                  lineHeight: 1.55,
                  letterSpacing: '0.02em',
                }}
              >
                Zero ambient fill. Form revealed strictly through calibrated studio
                light blades traversing liquid-chrome clearcoat geometry.
              </p>
            )}
          </div>

          {/* Interactive Light Blade Rail & Presets */}
          <div
            style={{
              pointerEvents: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              minWidth: viewport.isMobile ? '100%' : 360,
            }}
          >
            {/* Light Blade Sweep Slider */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span className="mono-label">LIGHT BLADE POSITION</span>
                <span className="mono-label" style={{ color: 'var(--ice-white)' }}>
                  {manualSweep >= 0 ? '+' : ''}
                  {Math.round(manualSweep * 100)}°
                </span>
              </div>
              <input
                type="range"
                min={-1}
                max={1}
                step={0.01}
                value={manualSweep}
                aria-label="Sweep overhead studio light blade"
                onPointerDown={() => setIsDraggingSweep(true)}
                onPointerUp={() => setIsDraggingSweep(false)}
                onTouchStart={() => setIsDraggingSweep(true)}
                onTouchEnd={() => setIsDraggingSweep(false)}
                onChange={(e) => setManualSweep(parseFloat(e.target.value))}
                style={{
                  width: '100%',
                  height: 24,
                  accentColor: '#F3F5F7',
                  cursor: 'ew-resize',
                  background: 'transparent',
                }}
              />
            </div>

            {/* Study Presets */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                border: '1px solid var(--hairline)',
                background: 'rgba(9, 11, 14, 0.78)',
              }}
            >
              {STUDIES.map((study, idx) => {
                const activeStudy = lightingStudy === study.id;
                return (
                  <button
                    key={study.id}
                    type="button"
                    onClick={() => setLightingStudy(study.id)}
                    style={{
                      padding: viewport.isMobile ? '10px 6px' : '9px 12px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: 10,
                      letterSpacing: '0.14em',
                      color: activeStudy ? 'var(--obsidian)' : 'var(--chrome)',
                      background: activeStudy ? 'var(--ice-white)' : 'transparent',
                      borderRight: idx < 2 ? '1px solid var(--hairline)' : 'none',
                      transition: 'background 0.25s ease, color 0.25s ease',
                    }}
                  >
                    {viewport.isMobile && study.id === 'sweep' ? 'SWEEP' : study.label}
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
