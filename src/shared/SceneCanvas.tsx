import { ReactNode, Suspense, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ResolvedQuality } from '../core/quality';
import { telemetryStore } from '../core/telemetry';
import { CinematicFallback } from './CinematicFallback';

interface SceneCanvasProps {
  conceptId: 'emergence' | 'liquid-genesis' | 'chrome-chamber';
  quality: ResolvedQuality;
  cameraPosition?: [number, number, number];
  cameraFov?: number;
  toneMappingExposure?: number;
  backgroundColor?: string;
  renderOnDemand?: boolean;
  onContextLost?: () => void;
  children: ReactNode;
}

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
      const frameTimeMs = Number((accTimeRef.current / Math.max(1, framesRef.current)).toFixed(1));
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

function CleanupLifecycle({ onContextLost }: { onContextLost: () => void }) {
  const { gl } = useThree();

  useEffect(() => {
    const dom = gl.domElement;
    const handleLost = (e: Event) => {
      e.preventDefault();
      onContextLost();
    };
    dom.addEventListener('webglcontextlost', handleLost, false);
    return () => {
      dom.removeEventListener('webglcontextlost', handleLost, false);
      gl.renderLists?.dispose();
    };
  }, [gl, onContextLost]);

  return null;
}

/**
 * Subtle SVG optical sensor grain data URI (zero external requests, eliminates 8-bit dark gradient banding)
 */
const FILM_GRAIN_SVG =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 160 160' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")";

export function SceneCanvas({
  conceptId,
  quality,
  cameraPosition = [4.2, 1.35, 4.6],
  cameraFov = 36,
  toneMappingExposure = 1.16,
  backgroundColor = '#090B0E',
  renderOnDemand = false,
  onContextLost,
  children,
}: SceneCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(
    typeof document !== 'undefined' ? !document.hidden : true
  );
  const [contextLost, setContextLost] = useState(false);

  const captureMode =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('capture') === '1';

  useEffect(() => {
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.02 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (quality.useCinematicFallback || contextLost) {
    return (
      <CinematicFallback
        conceptId={conceptId}
        reason={contextLost ? 'WebGL context interrupted' : 'Cinematic Lite Mode active'}
      />
    );
  }

  const active = inView && tabVisible;

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor,
        overflow: 'hidden',
      }}
    >
      <Canvas
        dpr={quality.dpr}
        frameloop={active ? (renderOnDemand ? 'demand' : 'always') : 'never'}
        shadows={quality.shadows}
        camera={{
          position: cameraPosition,
          fov: cameraFov,
          near: 0.08,
          far: 120,
        }}
        gl={{
          antialias: quality.antialias,
          powerPreference: 'high-performance',
          alpha: false,
          stencil: false,
          depth: true,
          preserveDrawingBuffer: captureMode,
          // AgX filmic tone mapping (Blender 4 standard) for natural metallic highlight roll-off
          toneMapping: THREE.AgXToneMapping,
          toneMappingExposure,
        }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.toneMapping = THREE.AgXToneMapping;
          gl.toneMappingExposure = toneMappingExposure;
        }}
      >
        <color attach="background" args={[backgroundColor]} />
        <TelemetryProbe />
        <CleanupLifecycle onContextLost={() => {
          setContextLost(true);
          onContextLost?.();
        }} />
        <Suspense fallback={null}>{children}</Suspense>
      </Canvas>

      {/* Delicate cinema optical vignette (frames focus naturally onto vehicle) */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse 76% 70% at 50% 48%, rgba(9,11,14,0) 56%, rgba(5,6,8,0.46) 100%)',
        }}
      />

      {/* Ultra-fine 35mm sensor micro-grain (prevents dark banding, adds photographic tactility) */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: 0.032,
          mixBlendMode: 'overlay',
          backgroundImage: FILM_GRAIN_SVG,
          backgroundSize: '160px 160px',
        }}
      />
    </div>
  );
}
