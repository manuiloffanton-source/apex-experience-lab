import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { ApexVehicle } from '../../shared/ApexVehicle';
import { ChamberArchitecture } from './ChamberArchitecture';
import { ResolvedQuality } from '../../core/quality';
import { ViewportState } from '../../core/useViewport';
import { createStudioScrimTexture } from '../../core/studioTextures';

export type ChamberAngleId = 'hero' | 'front' | 'profile' | 'rear' | 'axis';

export interface ChamberAnglePreset {
  id: ChamberAngleId;
  label: string;
  shortLabel: string;
  lens: string;
  desktopPos: [number, number, number];
  mobilePos: [number, number, number];
  target: [number, number, number];
  desktopFov: number;
  mobileFov: number;
}

export const CHAMBER_ANGLES: ChamberAnglePreset[] = [
  {
    id: 'hero',
    label: 'HERO 3/4',
    shortLabel: 'HERO',
    lens: '35MM',
    desktopPos: [4.45, 1.38, 5.15],
    mobilePos: [5.65, 2.15, 8.95],
    target: [0, 0.56, 0],
    desktopFov: 36,
    mobileFov: 44,
  },
  {
    id: 'front',
    label: 'LOW FRONT',
    shortLabel: 'FRONT',
    lens: '50MM',
    desktopPos: [0.35, 0.86, 5.35],
    mobilePos: [0.3, 1.12, 6.85],
    target: [0, 0.54, 0.35],
    desktopFov: 32,
    mobileFov: 40,
  },
  {
    id: 'profile',
    label: 'PROFILE',
    shortLabel: 'SIDE',
    lens: '85MM',
    desktopPos: [6.45, 1.08, 0.1],
    mobilePos: [7.65, 1.45, 0.15],
    target: [0, 0.56, 0],
    desktopFov: 28,
    mobileFov: 44,
  },
  {
    id: 'rear',
    label: 'REAR QUARTER',
    shortLabel: 'REAR',
    lens: '50MM',
    desktopPos: [-4.25, 1.24, -4.85],
    mobilePos: [-4.75, 1.82, -7.15],
    target: [0, 0.58, -0.1],
    desktopFov: 34,
    mobileFov: 44,
  },
  {
    id: 'axis',
    label: 'GALLERY AXIS',
    shortLabel: 'AXIS',
    lens: '28MM',
    desktopPos: [3.35, 3.25, 5.85],
    mobilePos: [3.6, 4.15, 7.65],
    target: [0, 0.45, 0],
    desktopFov: 42,
    mobileFov: 48,
  },
];

interface ChromeChamberSceneProps {
  quality: ResolvedQuality;
  viewport: ViewportState;
  activeAngle: ChamberAngleId;
  autoOrbit: boolean;
  replayToken: number;
  onUserInteract: () => void;
}

export function ChromeChamberScene({
  quality,
  viewport,
  activeAngle,
  autoOrbit,
  replayToken,
  onUserInteract,
}: ChromeChamberSceneProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const isTransitioningRef = useRef(false);
  const isPortrait = viewport.isMobile || viewport.isPortrait;
  const scrimTex = useMemo(() => createStudioScrimTexture(), []);

  useEffect(() => {
    return () => {
      scrimTex.dispose();
    };
  }, [scrimTex]);

  // Cinematic entry glide on mount & replay
  useEffect(() => {
    const preset = CHAMBER_ANGLES.find((a) => a.id === 'hero')!;
    const endPos = isPortrait ? preset.mobilePos : preset.desktopPos;
    const endFov = isPortrait ? preset.mobileFov : preset.desktopFov;
    const persp = camera as THREE.PerspectiveCamera;

    if (viewport.prefersReducedMotion) {
      camera.position.set(...endPos);
      persp.fov = endFov;
      persp.updateProjectionMatrix();
      controlsRef.current?.target.set(...preset.target);
      controlsRef.current?.update();
      return;
    }

    isTransitioningRef.current = true;
    camera.position.set(endPos[0] + 2.4, endPos[1] + 2.1, endPos[2] + 2.5);
    persp.fov = endFov + 4;
    persp.updateProjectionMatrix();

    const tl = gsap.timeline({
      onUpdate: () => {
        persp.updateProjectionMatrix();
        controlsRef.current?.update();
      },
      onComplete: () => {
        isTransitioningRef.current = false;
      },
    });

    tl.to(camera.position, {
      x: endPos[0],
      y: endPos[1],
      z: endPos[2],
      duration: 2.6,
      ease: 'power3.inOut',
    }, 0)
      .to(persp, {
        fov: endFov,
        duration: 2.6,
        ease: 'power3.inOut',
      }, 0);

    if (controlsRef.current) {
      tl.to(controlsRef.current.target, {
        x: preset.target[0],
        y: preset.target[1],
        z: preset.target[2],
        duration: 2.6,
        ease: 'power3.inOut',
      }, 0);
    }

    return () => {
      tl.kill();
      isTransitioningRef.current = false;
    };
  }, [replayToken, camera, isPortrait, viewport.prefersReducedMotion]);

  // Smooth GSAP transition when user picks a curated architectural angle
  useEffect(() => {
    const preset = CHAMBER_ANGLES.find((a) => a.id === activeAngle);
    if (!preset) return;
    const targetPos = isPortrait ? preset.mobilePos : preset.desktopPos;
    const targetFov = isPortrait ? preset.mobileFov : preset.desktopFov;
    const persp = camera as THREE.PerspectiveCamera;

    const dur = viewport.prefersReducedMotion ? 0.01 : 1.45;
    isTransitioningRef.current = true;

    const tl = gsap.timeline({
      onUpdate: () => {
        persp.updateProjectionMatrix();
        controlsRef.current?.update();
      },
      onComplete: () => {
        isTransitioningRef.current = false;
      },
    });

    tl.to(camera.position, {
      x: targetPos[0],
      y: targetPos[1],
      z: targetPos[2],
      duration: dur,
      ease: 'power3.inOut',
    }, 0)
      .to(persp, {
        fov: targetFov,
        duration: dur,
        ease: 'power3.inOut',
      }, 0);

    if (controlsRef.current) {
      tl.to(controlsRef.current.target, {
        x: preset.target[0],
        y: preset.target[1],
        z: preset.target[2],
        duration: dur,
        ease: 'power3.inOut',
      }, 0);
    }

    return () => {
      tl.kill();
      isTransitioningRef.current = false;
    };
  }, [activeAngle, isPortrait, camera, viewport.prefersReducedMotion]);

  // Gentle architectural turntable-orbit camera drift when autoOrbit is active
  useFrame(() => {
    if (!controlsRef.current) return;
    controlsRef.current.autoRotate =
      autoOrbit && !isTransitioningRef.current && !viewport.prefersReducedMotion;
  });

  return (
    <>
      <fog attach="fog" args={['#090B0E', 12, 30]} />

      {/* Calibrated Architectural Gallery Illumination */}
      <ambientLight intensity={0.08} color="#C4CBD2" />
      <directionalLight
        position={[0, 7.5, 2.5]}
        intensity={1.35}
        color="#F3F5F7"
        castShadow={quality.shadows}
        shadow-mapSize={[1024, 1024]}
      />
      <spotLight
        position={[-6, 4.5, -5.5]}
        angle={0.7}
        penumbra={0.92}
        intensity={48}
        distance={22}
        color="#C4CBD2"
      />
      <spotLight
        position={[6, 4.2, 5.5]}
        angle={0.68}
        penumbra={0.92}
        intensity={42}
        distance={22}
        color="#E2E8EE"
      />

      {/* Chamber-Matched Architectural PMREM Reflection Rig with Feathered Skylight Diffusers */}
      <Environment resolution={quality.envResolution} frames={1} environmentIntensity={1.08}>
        {/* Soft architectural concrete ceiling fill (gives rich metallic midtones on GT Silver bodywork) */}
        <Lightformer
          form="rect"
          intensity={0.56}
          color="#46505C"
          position={[0, 7.2, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[22, 26, 1]}
        />
        {/* Linear architectural skylight reflections matching physical ceiling coffers */}
        {[-6.8, -3.4, 0, 3.4, 6.8].map((z) => (
          <mesh
            key={`lf-bay-${z}`}
            position={[0, 5.75, z]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[10.5, 1.35]} />
            <meshBasicMaterial
              map={scrimTex}
              color={[3.6, 3.75, 3.95]}
              transparent
              toneMapped={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
        {/* Vertical architectural wall slits */}
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#C8D0D8"
          position={[-3.4, 2.4, -10]}
          rotation={[0, 0, 0]}
          scale={[0.35, 5.4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#C8D0D8"
          position={[3.4, 2.4, -10]}
          rotation={[0, 0, 0]}
          scale={[0.35, 5.4, 1]}
        />
        {/* Broad side architectural silk bounce panels */}
        <mesh position={[7.4, 1.8, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[14, 2.5]} />
          <meshBasicMaterial
            map={scrimTex}
            color={[2.0, 2.1, 2.25]}
            transparent
            toneMapped={false}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[-7.4, 1.8, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[14, 2.5]} />
          <meshBasicMaterial
            map={scrimTex}
            color={[2.0, 2.1, 2.25]}
            transparent
            toneMapped={false}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Front architectural bounce strip for intake & wheel definition */}
        <Lightformer
          form="rect"
          intensity={1.65}
          color="#DCE3EA"
          position={[0, 0.85, 9.5]}
          rotation={[0, Math.PI, 0]}
          scale={[13, 1.1, 1]}
        />
      </Environment>

      {/* Monumental Brutalist Chamber */}
      <ChamberArchitecture quality={quality} />

      {/* Hero Liquid Chrome Porsche 911 Turbo S Centered on Machined Plinth */}
      <ApexVehicle
        position={[0, 0, 0]}
        rotation={[0, 0.12, 0]}
        envIntensity={1.18}
        headlightIntensity={1.9}
        taillightIntensity={1.25}
        aoOpacity={0.95}
      />

      {/* Tightly Constrained Damped Cinema Orbit Controls (zero wall/floor clipping) */}
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.045}
        rotateSpeed={0.55}
        zoomSpeed={0.6}
        autoRotate={autoOrbit && !viewport.prefersReducedMotion}
        autoRotateSpeed={0.45}
        minDistance={isPortrait ? 4.4 : 3.8}
        maxDistance={isPortrait ? 9.2 : 8.2}
        minPolarAngle={0.45}
        maxPolarAngle={Math.PI / 2 - 0.07}
        onStart={onUserInteract}
      />
    </>
  );
}
