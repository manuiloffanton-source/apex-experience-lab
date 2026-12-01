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
      // Explicitly release GPU buffers on route transition
      gl.renderLists?.dispose();
    };
  }, [gl, onContextLost]);

  return null;
}

export function SceneCanvas({
  conceptId,
  quality,
  cameraPosition = [4.2, 1.35, 4.6],
  cameraFov = 36,
  toneMappingExposure = 1.1,
  backgroundColor = '#090B0E',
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
        frameloop={active ? 'always' : 'never'}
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
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure,
        }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = toneMappingExposure;
        }}
      >
        <color attach="background" args={[backgroundColor]} />
        <TelemetryProbe />
        <CleanupLifecycle onContextLost={() => setContextLost(true)} />
        <Suspense fallback={null}>{children}</Suspense>
      </Canvas>
    </div>
  );
}
