import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useProgress } from '@react-three/drei';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Activity,
  ArrowLeft,
  Camera,
  Eye,
  EyeOff,
  GitCompare,
  Move3d,
  SlidersHorizontal,
} from 'lucide-react';
import { QualityMode, ResolvedQuality } from '../../core/quality';
import { telemetryStore, TelemetrySnapshot } from '../../core/telemetry';
import { ViewportState } from '../../core/useViewport';
import { preloadApexVehicle } from '../../shared/ApexVehicle';
import { CinematicFallback } from '../../shared/CinematicFallback';
import {
  PHOTOREAL_ENV_LIST,
  PHOTOREAL_ENVIRONMENTS,
  PhotorealEnvId,
} from './environments';
import { PAINT_PRESET_LIST, PAINT_PRESETS, PaintPresetId } from './paintCatalog';
import { getNearestShotIndex, PHOTOREAL_SHOTS } from './cameraRig';
import { LabCameraMode, PhotorealScene } from './PhotorealScene';

gsap.registerPlugin(ScrollTrigger);
preloadApexVehicle();

interface PhotorealismLabPageProps {
  qualityMode: QualityMode;
  resolvedQuality: ResolvedQuality;
  onQualityChange: (next: QualityMode) => void;
  viewport: ViewportState;
}

const QUALITY_ORDER: QualityMode[] = ['auto', 'high', 'balanced', 'lite'];

function TelemetryProbe() {
  const { gl } = useThree();
  const framesRef = useRef(0);
  const accTimeRef = useRef(0);
  const lastReportRef = useRef(performance.now());

  useFrame((_, delta) => {
    framesRef.current += 1;
    accTimeRef.current += delta * 1000;
    const now = performance.now();
    const elapsed = now - lastReportRef.current;

    if (elapsed >= 450) {
      const fps = Math.round((framesRef.current * 1000) / elapsed);
      const frameTimeMs = Number(
        (accTimeRef.current / Math.max(1, framesRef.current)).toFixed(1)
      );
      telemetryStore.publish({
        fps,
        frameTimeMs,
        drawCalls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
        geometries: gl.info.memory.geometries,
        textures: gl.info.memory.textures,
        dpr: Number(gl.getPixelRatio().toFixed(2)),
      });
      framesRef.current = 0;
      accTimeRef.current = 0;
      lastReportRef.current = now;
    }
  });

  return null;
}

function isValidEnv(v: string | null): v is PhotorealEnvId {
  return Boolean(v && v in PHOTOREAL_ENVIRONMENTS);
}

function isValidPaint(v: string | null): v is PaintPresetId {
  return Boolean(v && v in PAINT_PRESETS);
}

export default function PhotorealismLabPage({
  qualityMode,
  resolvedQuality,
  onQualityChange,
  viewport,
}: PhotorealismLabPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialEnv = isValidEnv(searchParams.get('env'))
    ? (searchParams.get('env') as PhotorealEnvId)
    : 'architectural';
  const initialPaint = isValidPaint(searchParams.get('paint'))
    ? (searchParams.get('paint') as PaintPresetId)
    : 'gt-silver';
  const initialHudHidden = searchParams.get('hud') === '0';

  const [envId, setEnvId] = useState<PhotorealEnvId>(initialEnv);
  const [paintId, setPaintId] = useState<PaintPresetId>(initialPaint);
  const [cameraMode, setCameraMode] = useState<LabCameraMode>('scroll');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeShotIndex, setActiveShotIndex] = useState(0);
  const [orbitPresetReq, setOrbitPresetReq] = useState<{
    shotIndex: number;
    seq: number;
  } | null>(null);
  const [hudHidden, setHudHidden] = useState(initialHudHidden);
  const [showTelemetry, setShowTelemetry] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [envLoading, setEnvLoading] = useState(true);
  const [telemetry, setTelemetry] = useState<TelemetrySnapshot>(() =>
    telemetryStore.getSnapshot()
  );

  const stageRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const { active: modelLoading, progress: loadingProgress } = useProgress();
  const loadingActive = envLoading || modelLoading;

  const activeEnv = PHOTOREAL_ENVIRONMENTS[envId];
  const activePaint = PAINT_PRESETS[paintId];
  const activeShot = PHOTOREAL_SHOTS[activeShotIndex] ?? PHOTOREAL_SHOTS[0];
  const isMobile = viewport.isMobile;
  const isLightBackdrop = envId === 'editorial' || envId === 'architectural';

  useEffect(() => {
    if (!showTelemetry) return;
    return telemetryStore.subscribe(setTelemetry);
  }, [showTelemetry]);

  // Keep URL query params synced for direct reproducible inspection
  const handleSelectEnv = useCallback(
    (next: PhotorealEnvId) => {
      setEnvId(next);
      setSearchParams(
        (prev) => {
          const copy = new URLSearchParams(prev);
          copy.set('env', next);
          return copy;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const handleSelectPaint = useCallback(
    (next: PaintPresetId) => {
      setPaintId(next);
      setSearchParams(
        (prev) => {
          const copy = new URLSearchParams(prev);
          copy.set('paint', next);
          return copy;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  // Native 1:1 ScrollTrigger binding in Scroll Film mode (zero scroll hijacking)
  useEffect(() => {
    if (cameraMode !== 'scroll') return;
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const trigger = ScrollTrigger.create({
      trigger: stageEl,
      start: 'top top',
      end: () => Math.max(1, stageEl.scrollHeight - window.innerHeight),
      scrub: viewport.prefersReducedMotion ? 0 : 0.45,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = Math.max(0, Math.min(1, self.progress));
        scrollProgressRef.current = p;
        setScrollProgress(p);
        setActiveShotIndex(getNearestShotIndex(p));
      },
    });

    ScrollTrigger.refresh();
    return () => {
      trigger.kill();
    };
  }, [cameraMode, viewport.prefersReducedMotion, viewport.height, viewport.width]);

  // Optional initial shot jump via ?shot=0..4
  useEffect(() => {
    const rawShot = searchParams.get('shot');
    if (rawShot === null) return;
    const idx = Number(rawShot);
    if (!Number.isInteger(idx) || idx < 0 || idx >= PHOTOREAL_SHOTS.length) return;
    const targetP = PHOTOREAL_SHOTS[idx].scrollProgress;
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    window.scrollTo({ top: Math.round(targetP * maxScroll), behavior: 'auto' });
    scrollProgressRef.current = targetP;
    setScrollProgress(targetP);
    setActiveShotIndex(idx);
  }, [searchParams]);

  const jumpToShot = useCallback(
    (shotIndex: number) => {
      const shot = PHOTOREAL_SHOTS[shotIndex];
      if (!shot) return;
      setActiveShotIndex(shotIndex);

      if (cameraMode === 'orbit') {
        setOrbitPresetReq((prev) => ({
          shotIndex,
          seq: (prev?.seq ?? 0) + 1,
        }));
        return;
      }

      const stageEl = stageRef.current;
      const maxScroll = stageEl
        ? Math.max(1, stageEl.scrollHeight - window.innerHeight)
        : Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

      window.scrollTo({
        top: Math.round(shot.scrollProgress * maxScroll),
        behavior: viewport.prefersReducedMotion ? 'auto' : 'smooth',
      });
    },
    [cameraMode, viewport.prefersReducedMotion]
  );

  const cycleQuality = () => {
    const idx = QUALITY_ORDER.indexOf(qualityMode);
    onQualityChange(QUALITY_ORDER[(idx + 1) % QUALITY_ORDER.length]);
  };

  if (contextLost) {
    return (
      <div style={{ width: '100vw', height: '100dvh' }}>
        <CinematicFallback
          conceptId="emergence"
          reason="WebGL context interrupted — reload page to restore Photorealism Lab"
        />
      </div>
    );
  }

  const glassBg = isLightBackdrop
    ? 'rgba(12, 15, 20, 0.78)'
    : 'rgba(9, 11, 14, 0.76)';

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        backgroundColor: activeEnv.backgroundColor,
      }}
    >
      {/* Fixed Full-Viewport Photographic WebGL Canvas */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1,
          width: '100vw',
          height: '100dvh',
          backgroundColor: activeEnv.backgroundColor,
        }}
      >
        <Canvas
          dpr={resolvedQuality.dpr}
          shadows={resolvedQuality.shadows}
          camera={{
            position: isMobile ? [0, 1.02, 9.15] : [0, 0.88, 7.15],
            fov: isMobile ? 38 : 25,
            near: 0.1,
            far: 220,
          }}
          gl={{
            antialias: resolvedQuality.antialias,
            powerPreference: 'high-performance',
            alpha: false,
            depth: true,
            toneMapping: THREE.AgXToneMapping,
            toneMappingExposure: activeEnv.exposure,
          }}
          onCreated={({ gl }) => {
            gl.outputColorSpace = THREE.SRGBColorSpace;
            gl.toneMapping = THREE.AgXToneMapping;
            gl.toneMappingExposure = activeEnv.exposure;
            gl.shadowMap.type = THREE.PCFSoftShadowMap;
            gl.domElement.addEventListener(
              'webglcontextlost',
              (e) => {
                e.preventDefault();
                setContextLost(true);
              },
              false
            );
          }}
        >
          <TelemetryProbe />
          <PhotorealScene
            env={activeEnv}
            paint={activePaint}
            quality={resolvedQuality}
            viewport={viewport}
            cameraMode={cameraMode}
            scrollProgressRef={scrollProgressRef}
            orbitPresetRequest={orbitPresetReq}
            onEnvLoadingChange={setEnvLoading}
          />
        </Canvas>
      </div>

      {/* Scroll Stage (native 1:1 scroll in Scroll Film mode; locked 100dvh in Free Orbit mode) */}
      <main
        ref={stageRef}
        aria-label="APEX Photorealism Lab Scroll Stage"
        style={{
          position: 'relative',
          zIndex: 2,
          height:
            cameraMode === 'orbit'
              ? '100dvh'
              : isMobile
                ? '440dvh'
                : '520dvh',
          pointerEvents: 'none',
        }}
      />

      {/* Non-blocking HDRI / Asset loader badge */}
      {loadingActive && (
        <div
          style={{
            position: 'fixed',
            top: 'calc(max(12px, var(--safe-top)) + 54px)',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 42,
            padding: '6px 14px',
            background: 'rgba(9, 11, 14, 0.88)',
            border: '1px solid var(--hairline-strong)',
            pointerEvents: 'none',
          }}
        >
          <span className="mono-label" style={{ color: 'var(--ice-white)' }}>
            LOADING {activeEnv.shortName} HDRI · {Math.round(loadingProgress)}%
          </span>
        </div>
      )}

      {/* Floating Show-HUD pill when UI is hidden for clean studio inspection */}
      {hudHidden && (
        <button
          type="button"
          onClick={() => setHudHidden(false)}
          aria-label="Show Photorealism Lab controls"
          style={{
            position: 'fixed',
            top: 'max(14px, var(--safe-top))',
            right: 'max(14px, var(--safe-right))',
            zIndex: 50,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 12px',
            background: 'rgba(9, 11, 14, 0.72)',
            border: '1px solid var(--hairline-strong)',
            color: 'var(--ice-white)',
            fontFamily: 'var(--font-mono)',
            fontSize: 10,
            letterSpacing: '0.16em',
          }}
        >
          <Eye size={12} />
          <span>LAB UI</span>
        </button>
      )}

      {/* Minimal Architectural Photorealism Lab Controls */}
      {!hudHidden && (
        <>
          {/* TOP BAR: Brand + 4 Environment Switcher + Camera Mode / Compare / Quality / Hide */}
          <header
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              zIndex: 40,
              paddingTop: 'max(10px, var(--safe-top))',
              paddingLeft: 'max(14px, var(--safe-left))',
              paddingRight: 'max(14px, var(--safe-right))',
              paddingBottom: 10,
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              pointerEvents: 'none',
            }}
          >
            {/* Left: Brand & Return */}
            <div
              style={{
                pointerEvents: 'auto',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: isMobile ? '6px 10px' : '7px 12px',
                background: glassBg,
                border: '1px solid var(--hairline)',
              }}
            >
              <Link
                to="/cinematic"
                aria-label="Compare with Phase 02.1 Concept D"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}
              >
                <ArrowLeft size={13} color="var(--chrome)" />
                <span
                  className="display-title"
                  style={{
                    fontSize: isMobile ? 12 : 14,
                    letterSpacing: '0.28em',
                    fontWeight: 500,
                  }}
                >
                  APEX
                </span>
              </Link>
              {!isMobile && (
                <span className="mono-label" style={{ opacity: 0.78 }}>
                  / PHASE 02.2 · PHOTOREALISM LAB
                </span>
              )}
            </div>

            {/* Center: 4 On-Demand Environments */}
            <nav
              aria-label="Photorealism environments"
              style={{
                pointerEvents: 'auto',
                display: 'flex',
                alignItems: 'center',
                background: glassBg,
                border: '1px solid var(--hairline)',
                order: isMobile ? 3 : 0,
                width: isMobile ? '100%' : 'auto',
              }}
            >
              {PHOTOREAL_ENV_LIST.map((item, idx) => {
                const active = item.id === envId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectEnv(item.id)}
                    aria-pressed={active}
                    style={{
                      flex: isMobile ? 1 : undefined,
                      padding: isMobile ? '7px 4px' : '8px 12px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: isMobile ? 9 : 10,
                      letterSpacing: isMobile ? '0.08em' : '0.14em',
                      color: active ? 'var(--obsidian)' : 'var(--ice-white)',
                      background: active ? 'var(--ice-white)' : 'transparent',
                      borderRight:
                        idx < PHOTOREAL_ENV_LIST.length - 1
                          ? '1px solid var(--hairline)'
                          : 'none',
                      whiteSpace: 'nowrap',
                      transition: 'background 0.2s ease, color 0.2s ease',
                    }}
                  >
                    {isMobile ? `${item.code}·${item.mobileLabel}` : `${item.code} · ${item.shortName}`}
                  </button>
                );
              })}
            </nav>

            {/* Right: Mode, Compare 02.1, Quality, Telemetry, Hide UI */}
            <div
              style={{
                pointerEvents: 'auto',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <button
                type="button"
                onClick={() =>
                  setCameraMode((m) => (m === 'scroll' ? 'orbit' : 'scroll'))
                }
                title="Toggle Scroll Film vs Free Orbit Camera"
                aria-label="Toggle camera mode"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: isMobile ? '7px 8px' : '8px 11px',
                  background:
                    cameraMode === 'orbit'
                      ? 'var(--ice-white)'
                      : glassBg,
                  color:
                    cameraMode === 'orbit'
                      ? 'var(--obsidian)'
                      : 'var(--ice-white)',
                  border: '1px solid var(--hairline)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 9.5,
                  letterSpacing: '0.14em',
                }}
              >
                {cameraMode === 'orbit' ? <Move3d size={12} /> : <Camera size={12} />}
                <span>{cameraMode === 'orbit' ? 'ORBIT' : 'SCROLL'}</span>
              </button>

              {!isMobile && (
                <Link
                  to="/cinematic"
                  title="Compare with Phase 02.1 Concept D"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '8px 10px',
                    background: glassBg,
                    color: 'var(--chrome)',
                    border: '1px solid var(--hairline)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 9.5,
                    letterSpacing: '0.14em',
                  }}
                >
                  <GitCompare size={12} />
                  <span>02.1</span>
                </Link>
              )}

              <button
                type="button"
                onClick={cycleQuality}
                title={`Quality: ${qualityMode.toUpperCase()} (${resolvedQuality.effectiveTier.toUpperCase()})`}
                aria-label="Switch graphics quality"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: isMobile ? '7px 8px' : '8px 10px',
                  background: glassBg,
                  color: 'var(--chrome)',
                  border: '1px solid var(--hairline)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 9.5,
                  letterSpacing: '0.14em',
                }}
              >
                <SlidersHorizontal size={12} />
                {!isMobile && (
                  <span>
                    {qualityMode === 'auto'
                      ? `AUTO·${resolvedQuality.effectiveTier === 'balanced' ? 'BAL' : resolvedQuality.effectiveTier.toUpperCase()}`
                      : qualityMode.toUpperCase()}
                  </span>
                )}
              </button>

              {!isMobile && (
                <button
                  type="button"
                  onClick={() => setShowTelemetry((v) => !v)}
                  title="Toggle live WebGL telemetry"
                  aria-label="Toggle live WebGL telemetry"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    padding: '8px 9px',
                    background: showTelemetry ? 'var(--ice-white)' : glassBg,
                    color: showTelemetry ? 'var(--obsidian)' : 'var(--chrome)',
                    border: '1px solid var(--hairline)',
                  }}
                >
                  <Activity size={12} />
                </button>
              )}

              <button
                type="button"
                onClick={() => setHudHidden(true)}
                title="Hide Lab UI for clean photographic inspection"
                aria-label="Hide Lab UI"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: isMobile ? '7px 8px' : '8px 9px',
                  background: glassBg,
                  color: 'var(--chrome)',
                  border: '1px solid var(--hairline)',
                }}
              >
                <EyeOff size={12} />
              </button>
            </div>
          </header>

          {/* BOTTOM COMPACT STUDIO DOCK: 4 Paint Swatches + 5 Identical Comparison Shots */}
          <footer
            style={{
              position: 'fixed',
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 40,
              paddingLeft: 'max(14px, var(--safe-left))',
              paddingRight: 'max(14px, var(--safe-right))',
              paddingBottom: 'max(12px, var(--safe-bottom))',
              display: 'flex',
              flexDirection: isMobile ? 'column' : 'row',
              alignItems: isMobile ? 'stretch' : 'flex-end',
              justifyContent: 'space-between',
              gap: 8,
              pointerEvents: 'none',
            }}
          >
            {/* Paint Selector + Active Environment Readout */}
            <div
              style={{
                pointerEvents: 'auto',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                padding: isMobile ? '7px 10px' : '8px 12px',
                background: glassBg,
                border: '1px solid var(--hairline)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                {PAINT_PRESET_LIST.map((p) => {
                  const active = p.id === paintId;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectPaint(p.id)}
                      title={`${p.name} (${p.porscheCode})`}
                      aria-label={`Select paint ${p.name}`}
                      aria-pressed={active}
                      style={{
                        width: isMobile ? 22 : 24,
                        height: isMobile ? 22 : 24,
                        borderRadius: '50%',
                        background: p.swatchHex,
                        border: active
                          ? '2px solid #FFFFFF'
                          : '1px solid rgba(255,255,255,0.32)',
                        boxShadow: active
                          ? '0 0 0 2px rgba(9,11,14,0.85)'
                          : 'none',
                        transition: 'transform 0.2s ease',
                        transform: active ? 'scale(1.08)' : 'scale(1)',
                      }}
                    />
                  );
                })}
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1,
                  paddingLeft: 8,
                  borderLeft: '1px solid var(--hairline)',
                }}
              >
                <span
                  className="mono-label"
                  style={{
                    fontSize: isMobile ? 8.5 : 9.5,
                    color: 'var(--ice-white)',
                  }}
                >
                  {activePaint.shortName} · {activePaint.porscheCode}
                </span>
                <span
                  className="mono-label"
                  style={{
                    fontSize: 8,
                    color: 'var(--chrome)',
                    opacity: 0.82,
                  }}
                >
                  {activeEnv.code} · {activeEnv.name.toUpperCase()}
                </span>
              </div>
            </div>

            {/* 5 Identical Comparison Camera Angles + Progress */}
            <div
              style={{
                pointerEvents: 'auto',
                display: 'flex',
                flexDirection: 'column',
                alignItems: isMobile ? 'stretch' : 'flex-end',
                gap: 5,
              }}
            >
              {!isMobile && (
                <div
                  className="mono-label"
                  style={{
                    fontSize: 8.5,
                    color: 'var(--ice-white)',
                    padding: '3px 8px',
                    background: glassBg,
                    border: '1px solid var(--hairline)',
                  }}
                >
                  {activeShot.lensLabel} ·{' '}
                  {cameraMode === 'orbit'
                    ? 'FREE ORBIT'
                    : `${String(Math.round(scrollProgress * 100)).padStart(2, '0')}%`}
                </div>
              )}

              <nav
                aria-label="Comparison camera angles"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(5, 1fr)',
                  background: glassBg,
                  border: '1px solid var(--hairline)',
                }}
              >
                {PHOTOREAL_SHOTS.map((shot, idx) => {
                  const active = shot.index === activeShotIndex;
                  return (
                    <button
                      key={shot.code}
                      type="button"
                      onClick={() => jumpToShot(shot.index)}
                      aria-current={active ? 'step' : undefined}
                      style={{
                        padding: isMobile ? '8px 4px' : '8px 11px',
                        fontFamily: 'var(--font-mono)',
                        fontSize: isMobile ? 8.5 : 9.5,
                        letterSpacing: isMobile ? '0.06em' : '0.13em',
                        color: active ? 'var(--obsidian)' : 'var(--ice-white)',
                        background: active ? 'var(--ice-white)' : 'transparent',
                        borderRight:
                          idx < PHOTOREAL_SHOTS.length - 1
                            ? '1px solid var(--hairline)'
                            : 'none',
                        whiteSpace: 'nowrap',
                        transition: 'background 0.2s ease, color 0.2s ease',
                      }}
                    >
                      {isMobile ? `${shot.code} ${shot.shortLabel.split(' ')[0]}` : `${shot.code} · ${shot.shortLabel}`}
                    </button>
                  );
                })}
              </nav>
            </div>
          </footer>

          {/* Live Measured WebGL Telemetry Overlay (Desktop on-demand) */}
          {showTelemetry && (
            <aside
              style={{
                position: 'fixed',
                top: 'calc(max(12px, var(--safe-top)) + 52px)',
                right: 'max(14px, var(--safe-right))',
                zIndex: 45,
                padding: '11px 13px',
                background: 'rgba(9, 11, 14, 0.92)',
                border: '1px solid var(--hairline-strong)',
                fontFamily: 'var(--font-mono)',
                fontSize: 10,
                letterSpacing: '0.14em',
                color: 'var(--chrome)',
                minWidth: 220,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: 7,
                  paddingBottom: 6,
                  borderBottom: '1px solid var(--hairline)',
                  color: 'var(--ice-white)',
                }}
              >
                <span>PHOTOREAL TELEMETRY</span>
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
            </aside>
          )}
        </>
      )}
    </div>
  );
}
