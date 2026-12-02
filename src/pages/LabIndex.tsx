import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowUpRight, SlidersHorizontal } from 'lucide-react';
import { QualityMode, ResolvedQuality } from '../core/quality';
import { ViewportState } from '../core/useViewport';
import { preloadApexVehicle } from '../shared/ApexVehicle';

interface LabIndexProps {
  qualityMode: QualityMode;
  resolvedQuality: ResolvedQuality;
  onQualityChange: (next: QualityMode) => void;
  viewport: ViewportState;
}

const EXPERIMENTS = [
  {
    index: '04',
    code: 'CONCEPT D · PHASE 02',
    title: 'THE ART OF PERFECTION',
    path: '/cinematic',
    method: '6-ACT SCROLL CINEMATOGRAPHY · ATELIER FINALE',
    lens: '28MM – 85MM SPLINE',
    summary:
      'Flagship scroll-driven automotive commercial film across six continuous acts: light awakening, crouched perspective, macro liquid-chrome surface, wheel precision, crimson rear character, and monumental brutalist Atelier.',
    spec: 'Quaternion Spline Rig · Dedicated Mobile Direction · Optional Ambient Sound',
  },
  {
    index: '01',
    code: 'CONCEPT A',
    title: 'EMERGENCE',
    path: '/emergence',
    method: 'LIGHT BLADE REVEAL · SPATIAL TYPOGRAPHY',
    lens: '85MM STUDIO',
    summary:
      'Pitch-black studio void where a single overhead light blade sweeps across liquid-chrome clearcoat, sculpting the vehicle strictly through moving reflections.',
    spec: 'Dynamic PMREM Softbox Sweep · Spatial Occluded APEX Wordmark',
  },
  {
    index: '02',
    code: 'CONCEPT B',
    title: 'LIQUID GENESIS',
    path: '/liquid-genesis',
    method: 'GLSL LIQUID CHROME · OPTICAL MATCH CUT',
    lens: '100MM MACRO → 35MM',
    summary:
      'Harmonic molten-chrome monolith with analytical GLSL surface normals transitioning via scroll-choreographed specular horizon match cut onto automotive coachwork.',
    spec: 'GSAP ScrollTrigger 3-Act Sequence · Shared Studio Reflection Continuity',
  },
  {
    index: '03',
    code: 'CONCEPT C',
    title: 'THE CHROME CHAMBER',
    path: '/chrome-chamber',
    method: 'BRUTALIST ARCHITECTURE · ORBITAL STUDY',
    lens: '28MM – 85MM AXIS',
    summary:
      'Monumental dark concrete and graphite vault with recessed linear skylight baffles, circular machined titanium plinth, and damped architectural camera choreography.',
    spec: '5 Curated Architectural Angles · Constrained Damped Cinema Orbit',
  },
] as const;

const SWATCHES = [
  { name: 'OBSIDIAN', hex: '#090B0E' },
  { name: 'GRAPHITE', hex: '#20262D' },
  { name: 'TITANIUM', hex: '#687680' },
  { name: 'CHROME', hex: '#C4CBD2' },
  { name: 'ICE WHITE', hex: '#F3F5F7' },
] as const;

const QUALITY_ORDER: QualityMode[] = ['auto', 'high', 'balanced', 'lite'];

export function LabIndex({
  qualityMode,
  resolvedQuality,
  onQualityChange,
  viewport,
}: LabIndexProps) {
  const [activeRow, setActiveRow] = useState<number>(0);

  // Idle background preload of the shared 1.6 MB Draco GLB so entering any concept is rapid
  useEffect(() => {
    if (resolvedQuality.useCinematicFallback) return;
    const timer = window.setTimeout(() => {
      preloadApexVehicle();
    }, 600);
    return () => window.clearTimeout(timer);
  }, [resolvedQuality.useCinematicFallback]);

  const cycleQuality = () => {
    const idx = QUALITY_ORDER.indexOf(qualityMode);
    onQualityChange(QUALITY_ORDER[(idx + 1) % QUALITY_ORDER.length]);
  };

  return (
    <div
      style={{
        minHeight: '100dvh',
        backgroundColor: 'var(--obsidian)',
        color: 'var(--ice-white)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Subtle architectural specular backdrop light gradient (zero neon, pure monochrome chrome) */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          background:
            'radial-gradient(ellipse 65% 40% at 72% 18%, rgba(196, 203, 210, 0.08) 0%, rgba(32, 38, 45, 0.06) 42%, rgba(9, 11, 14, 0) 75%)',
          pointerEvents: 'none',
        }}
      />

      {/* Top Architectural Header */}
      <header
        className="hairline-b"
        style={{
          position: 'relative',
          zIndex: 10,
          paddingTop: 'max(18px, var(--safe-top))',
          paddingBottom: 18,
          paddingLeft: 'max(20px, var(--safe-left))',
          paddingRight: 'max(20px, var(--safe-right))',
        }}
      >
        <div
          style={{
            maxWidth: 1440,
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span
              className="display-title"
              style={{
                fontSize: viewport.isMobile ? 16 : 18,
                fontWeight: 500,
                letterSpacing: '0.36em',
              }}
            >
              APEX
            </span>
            <span className="mono-label" style={{ opacity: 0.72, whiteSpace: 'nowrap' }}>
              {viewport.isMobile ? 'LAB 01' : 'PHASE 01 — EXPERIENCE LAB'}
            </span>
          </div>

          <button
            type="button"
            onClick={cycleQuality}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 12px',
              border: '1px solid var(--hairline)',
              background: 'rgba(20, 24, 29, 0.65)',
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              letterSpacing: '0.16em',
              color: 'var(--chrome)',
            }}
          >
            <SlidersHorizontal size={12} strokeWidth={1.6} />
            <span>
              RENDER: {qualityMode.toUpperCase()}
              {qualityMode === 'auto' ? ` (${resolvedQuality.effectiveTier.toUpperCase()})` : ''}
            </span>
          </button>
        </div>
      </header>

      {/* Main Editorial Grid */}
      <main
        style={{
          position: 'relative',
          zIndex: 10,
          flex: 1,
          paddingTop: viewport.isMobile ? 34 : 56,
          paddingBottom: viewport.isMobile ? 34 : 52,
          paddingLeft: 'max(20px, var(--safe-left))',
          paddingRight: 'max(20px, var(--safe-right))',
        }}
      >
        <div style={{ maxWidth: 1440, margin: '0 auto' }}>
          {/* Hero Masthead */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: viewport.isMobile ? '1fr' : '1.45fr 1fr',
              gap: viewport.isMobile ? 24 : 48,
              alignItems: 'end',
              paddingBottom: viewport.isMobile ? 32 : 52,
              borderBottom: '1px solid var(--hairline)',
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="mono-label" style={{ marginBottom: 14 }}>
                CREATIVE DIRECTION · LIQUID CHROME · PHOTOREALISM STUDY
              </div>
              <h1
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 300,
                  fontSize: 'clamp(36px, 6.4vw, 84px)',
                  lineHeight: 0.96,
                  letterSpacing: '0.09em',
                  textTransform: 'uppercase',
                  background:
                    'linear-gradient(180deg, #F3F5F7 10%, #C4CBD2 58%, #687680 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                BEYOND
                <br />
                THE SURFACE
              </h1>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
                maxWidth: 440,
              }}
            >
              <p
                style={{
                  fontSize: viewport.isMobile ? 13 : 14,
                  lineHeight: 1.65,
                  color: 'var(--chrome)',
                  fontWeight: 300,
                }}
              >
                Experimental automotive digital studio validating three independent
                visual directions for the flagship APEX web experience. Each
                prototype uses the same calibrated silver-titanium sports car for
                objective creative evaluation.
              </p>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: 12,
                  paddingTop: 12,
                  borderTop: '1px solid var(--hairline)',
                }}
              >
                <div>
                  <div className="mono-label">HERO SUBJECT</div>
                  <div style={{ fontSize: 12, color: 'var(--ice-white)', marginTop: 4 }}>
                    Porsche 911 Turbo S (992) · GT Silver
                  </div>
                </div>
                <div>
                  <div className="mono-label">RENDER ENGINE</div>
                  <div style={{ fontSize: 12, color: 'var(--ice-white)', marginTop: 4 }}>
                    PBR WebGL · Studio PMREM
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* 3 Isolated Concept Directory Rows (Zero generic cards) */}
          <section aria-label="Experience Lab Concepts" style={{ marginTop: 8 }}>
            {EXPERIMENTS.map((exp, idx) => {
              const highlighted = activeRow === idx;
              return (
                <motion.div
                  key={exp.index}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.65,
                    delay: 0.16 + idx * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  onMouseEnter={() => setActiveRow(idx)}
                  onFocus={() => setActiveRow(idx)}
                  style={{
                    borderBottom: '1px solid var(--hairline)',
                    background:
                      highlighted && !viewport.isMobile
                        ? 'linear-gradient(90deg, rgba(196, 203, 210, 0.045) 0%, rgba(9, 11, 14, 0) 75%)'
                        : 'transparent',
                    transition: 'background 0.35s ease',
                  }}
                >
                  <Link
                    to={exp.path}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: viewport.isMobile
                        ? '1fr'
                        : '88px 1.15fr 1.35fr 150px',
                      alignItems: viewport.isMobile ? 'start' : 'center',
                      gap: viewport.isMobile ? 12 : 28,
                      padding: viewport.isMobile ? '24px 0' : '30px 12px',
                    }}
                  >
                    {/* Index & Code */}
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: viewport.isMobile ? 'row' : 'column',
                        justifyContent: 'space-between',
                        width: '100%',
                        alignItems: viewport.isMobile ? 'center' : 'flex-start',
                        gap: 6,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: viewport.isMobile ? 11 : 12,
                          letterSpacing: '0.2em',
                          color: 'var(--titanium)',
                        }}
                      >
                        {exp.index} / 04
                      </span>
                      <span className="mono-label" style={{ color: 'var(--chrome)' }}>
                        {exp.code}
                      </span>
                    </div>

                    {/* Title & Method */}
                    <div>
                      <h2
                        className="display-title"
                        style={{
                          fontSize: viewport.isMobile ? 24 : 30,
                          letterSpacing: '0.2em',
                          marginBottom: 8,
                          color: 'var(--ice-white)',
                        }}
                      >
                        {exp.title}
                      </h2>
                      <div className="mono-label" style={{ color: 'var(--titanium)' }}>
                        {exp.method}
                      </div>
                    </div>

                    {/* Summary & Spec */}
                    <div>
                      <p
                        style={{
                          fontSize: 13,
                          lineHeight: 1.6,
                          color: 'var(--chrome)',
                          opacity: 0.82,
                          marginBottom: 8,
                          maxWidth: 480,
                        }}
                      >
                        {exp.summary}
                      </p>
                      <div className="mono-label" style={{ opacity: 0.68 }}>
                        {exp.lens} · {exp.spec}
                      </div>
                    </div>

                    {/* Action CTA */}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: viewport.isMobile ? 'flex-start' : 'flex-end',
                        marginTop: viewport.isMobile ? 6 : 0,
                      }}
                    >
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '10px 16px',
                          border: `1px solid ${
                            highlighted ? 'var(--ice-white)' : 'var(--hairline-strong)'
                          }`,
                          background: highlighted
                            ? 'var(--ice-white)'
                            : 'rgba(9, 11, 14, 0.6)',
                          color: highlighted ? 'var(--obsidian)' : 'var(--ice-white)',
                          fontFamily: 'var(--font-mono)',
                          fontSize: 10,
                          letterSpacing: '0.2em',
                          transition: 'all 0.25s ease',
                        }}
                      >
                        <span>LAUNCH</span>
                        <ArrowUpRight size={13} strokeWidth={1.7} />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </section>
        </div>
      </main>

      {/* Architectural Palette & Asset Attribution Footer */}
      <footer
        className="hairline-t"
        style={{
          position: 'relative',
          zIndex: 10,
          paddingTop: 18,
          paddingBottom: 'max(18px, var(--safe-bottom))',
          paddingLeft: 'max(20px, var(--safe-left))',
          paddingRight: 'max(20px, var(--safe-right))',
        }}
      >
        <div
          style={{
            maxWidth: 1440,
            margin: '0 auto',
            display: 'flex',
            flexDirection: viewport.isMobile ? 'column' : 'row',
            alignItems: viewport.isMobile ? 'flex-start' : 'center',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          {/* Liquid Chrome Swatches */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}>
            {SWATCHES.map((sw) => (
              <div
                key={sw.name}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}
              >
                <span
                  style={{
                    width: 10,
                    height: 10,
                    backgroundColor: sw.hex,
                    border: '1px solid var(--hairline-strong)',
                    display: 'inline-block',
                  }}
                />
                <span className="mono-label" style={{ fontSize: 9 }}>
                  {sw.name}
                </span>
              </div>
            ))}
          </div>

          <div className="mono-label" style={{ fontSize: 9, opacity: 0.72 }}>
            3D MODEL: PORSCHE 911 TURBO S BY 3D CARS STUDIO (CC BY 4.0) · AGX STUDIO PBR
          </div>
        </div>
      </footer>
    </div>
  );
}
