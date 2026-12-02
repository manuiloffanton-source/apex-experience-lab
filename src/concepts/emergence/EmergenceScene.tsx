import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, MeshReflectorMaterial } from '@react-three/drei';
import { ApexVehicle } from '../../shared/ApexVehicle';
import { SpatialApexBackdrop } from './SpatialApexBackdrop';
import { ResolvedQuality } from '../../core/quality';
import { ViewportState } from '../../core/useViewport';
import {
  createStudioFloorRoughnessMap,
  createStudioScrimTexture,
} from '../../core/studioTextures';

export type LightingStudy = 'silhouette' | 'sweep' | 'studio';

interface EmergenceSceneProps {
  quality: ResolvedQuality;
  viewport: ViewportState;
  replayToken: number;
  lightingStudy: LightingStudy;
  manualSweep: number; // -1..1 user light blade position
  isUserSweeping: boolean;
  onIntroComplete: () => void;
}

interface AnimationState {
  bladeX: number;
  bladeZ: number;
  bladeIntensity: number;
  rimIntensity: number;
  fillIntensity: number;
  envIntensity: number;
  headlightIntensity: number;
  taillightIntensity: number;
  backdropOpacity: number;
  camX: number;
  camY: number;
  camZ: number;
  targetX: number;
  targetY: number;
  targetZ: number;
}

export function EmergenceScene({
  quality,
  viewport,
  replayToken,
  lightingStudy,
  manualSweep,
  isUserSweeping,
  onIntroComplete,
}: EmergenceSceneProps) {
  const { camera } = useThree();
  const isPortrait = viewport.isMobile || viewport.isPortrait;

  const bladeRef = useRef<THREE.Mesh>(null);
  const rimLeftRef = useRef<THREE.Mesh>(null);
  const rimRightRef = useRef<THREE.Mesh>(null);
  const topKeyLightRef = useRef<THREE.SpotLight>(null);
  const rimSpotRef = useRef<THREE.SpotLight>(null);

  const { scrimTex, floorRoughTex } = useMemo(
    () => ({
      scrimTex: createStudioScrimTexture(),
      floorRoughTex: createStudioFloorRoughnessMap(),
    }),
    []
  );

  useEffect(() => {
    return () => {
      scrimTex.dispose();
      floorRoughTex.dispose();
    };
  }, [scrimTex, floorRoughTex]);

  const [introPlaying, setIntroPlaying] = useState(true);
  const [vehicleEnv, setVehicleEnv] = useState(0.2);
  const [headlightVal, setHeadlightVal] = useState(0);
  const [taillightVal, setTaillightVal] = useState(0);
  const [backdropOpacity, setBackdropOpacity] = useState(0);

  const animRef = useRef<AnimationState>({
    bladeX: -5.5,
    bladeZ: -1.8,
    bladeIntensity: 0.4,
    rimIntensity: 0,
    fillIntensity: 0,
    envIntensity: 0.15,
    headlightIntensity: 0,
    taillightIntensity: 0,
    backdropOpacity: 0,
    camX: isPortrait ? 2.15 : 2.0,
    camY: isPortrait ? 0.96 : 0.84,
    camZ: isPortrait ? 3.25 : 2.45,
    targetX: 0.1,
    targetY: 0.56,
    targetZ: 0.35,
  });

  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const pointerCurrentRef = useRef({ x: 0, y: 0 });

  // Subtle pointer parallax on desktop (zero hover dependency on mobile)
  useEffect(() => {
    if (viewport.isTouch || viewport.prefersReducedMotion) return;
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      pointerTargetRef.current = { x: nx, y: ny };
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [viewport.isTouch, viewport.prefersReducedMotion]);

  // GSAP Cinema Intro Timeline
  useEffect(() => {
    const state = animRef.current;

    const endCam = isPortrait
      ? { x: 4.95, y: 1.98, z: 8.15, tx: 0, ty: 0.44, tz: 0 }
      : { x: 4.18, y: 1.18, z: 4.98, tx: -0.04, ty: 0.56, tz: 0.05 };

    if (viewport.prefersReducedMotion) {
      state.bladeX = 0.25;
      state.bladeZ = 0.15;
      state.bladeIntensity = 5.2;
      state.rimIntensity = 2.6;
      state.fillIntensity = 1.25;
      state.envIntensity = 1.1;
      state.headlightIntensity = 1.75;
      state.taillightIntensity = 0.7;
      state.backdropOpacity = 0.95;
      state.camX = endCam.x;
      state.camY = endCam.y;
      state.camZ = endCam.z;
      state.targetX = endCam.tx;
      state.targetY = endCam.ty;
      state.targetZ = endCam.tz;
      setVehicleEnv(1.1);
      setHeadlightVal(1.75);
      setTaillightVal(0.7);
      setBackdropOpacity(0.95);
      setIntroPlaying(false);
      onIntroComplete();
      return;
    }

    setIntroPlaying(true);

    // Reset to pitch-dark initial state
    state.bladeX = -6.2;
    state.bladeZ = -1.6;
    state.bladeIntensity = 0.8;
    state.rimIntensity = 0;
    state.fillIntensity = 0;
    state.envIntensity = 0.14;
    state.headlightIntensity = 0;
    state.taillightIntensity = 0;
    state.backdropOpacity = 0;
    state.camX = isPortrait ? 2.1 : 1.92;
    state.camY = isPortrait ? 0.94 : 0.82;
    state.camZ = isPortrait ? 3.2 : 2.38;
    state.targetX = 0.12;
    state.targetY = 0.58;
    state.targetZ = 0.42;

    const tl = gsap.timeline({
      onUpdate: () => {
        setVehicleEnv(state.envIntensity);
        setHeadlightVal(state.headlightIntensity);
        setTaillightVal(state.taillightIntensity);
        setBackdropOpacity(state.backdropOpacity);
      },
      onComplete: () => {
        setIntroPlaying(false);
        onIntroComplete();
      },
    });

    // Act I: Light blade emerges across pitch-dark body
    tl.to(state, {
      bladeIntensity: 6.8,
      envIntensity: 0.78,
      duration: 1.15,
      ease: 'power2.out',
    }, 0.15)
      .to(state, {
        bladeX: 1.85,
        bladeZ: 0.5,
        duration: 2.35,
        ease: 'power2.inOut',
      }, 0.25)
      .to(state, {
        headlightIntensity: 1.85,
        taillightIntensity: 0.75,
        duration: 0.9,
        ease: 'power3.out',
      }, 1.05)

      // Act II: Sculptural rim lights + cinema camera pull-back
      .to(state, {
        camX: endCam.x,
        camY: endCam.y,
        camZ: endCam.z,
        targetX: endCam.tx,
        targetY: endCam.ty,
        targetZ: endCam.tz,
        duration: 2.55,
        ease: 'power3.inOut',
      }, 0.95)
      .to(state, {
        rimIntensity: 2.9,
        fillIntensity: 1.2,
        envIntensity: 1.12,
        bladeX: 0.15,
        bladeIntensity: 5.4,
        duration: 2.1,
        ease: 'power2.out',
      }, 2.05)

      // Act III: Spatial APEX typography emerges behind vehicle silhouette
      .to(state, {
        backdropOpacity: 0.95,
        duration: 1.35,
        ease: 'power2.out',
      }, 2.75);

    return () => {
      tl.kill();
    };
  }, [replayToken, isPortrait, viewport.prefersReducedMotion]);

  // Lighting study transitions after intro
  useEffect(() => {
    if (introPlaying) return;
    const state = animRef.current;

    const presets: Record<
      LightingStudy,
      { bladeIntensity: number; rimIntensity: number; fillIntensity: number; envIntensity: number }
    > = {
      silhouette: {
        bladeIntensity: 7.4,
        rimIntensity: 3.4,
        fillIntensity: 0.18,
        envIntensity: 0.88,
      },
      sweep: {
        bladeIntensity: 5.6,
        rimIntensity: 2.7,
        fillIntensity: 1.15,
        envIntensity: 1.12,
      },
      studio: {
        bladeIntensity: 4.8,
        rimIntensity: 3.1,
        fillIntensity: 2.25,
        envIntensity: 1.32,
      },
    };

    const target = presets[lightingStudy];
    const tween = gsap.to(state, {
      ...target,
      duration: 0.95,
      ease: 'power2.out',
      onUpdate: () => setVehicleEnv(state.envIntensity),
    });

    return () => {
      tween.kill();
    };
  }, [lightingStudy, introPlaying]);

  // Smooth camera FOV recalibration on orientation change
  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    persp.fov = isPortrait ? 44 : 34;
    persp.updateProjectionMatrix();
  }, [camera, isPortrait]);

  // Dynamic environment cubemap updates while intro plays or user sweeps light rail
  const dynamicEnvActive =
    (introPlaying || isUserSweeping) && quality.dynamicEnvFrames !== 1;

  useFrame((_, delta) => {
    const state = animRef.current;
    const dt = Math.min(delta, 0.05);

    // Smooth pointer parallax
    pointerCurrentRef.current.x = THREE.MathUtils.lerp(
      pointerCurrentRef.current.x,
      pointerTargetRef.current.x,
      dt * 2.5
    );
    pointerCurrentRef.current.y = THREE.MathUtils.lerp(
      pointerCurrentRef.current.y,
      pointerTargetRef.current.y,
      dt * 2.5
    );

    const px = introPlaying ? 0 : pointerCurrentRef.current.x * 0.28;
    const py = introPlaying ? 0 : pointerCurrentRef.current.y * 0.1;

    camera.position.set(state.camX + px, state.camY - py, state.camZ);
    camera.lookAt(state.targetX, state.targetY, state.targetZ);

    // Position the overhead studio light blade
    const activeBladeX = introPlaying
      ? state.bladeX
      : THREE.MathUtils.lerp(
          bladeRef.current?.position.x ?? state.bladeX,
          manualSweep * 4.4 + px * 1.4,
          dt * 5.2
        );

    if (bladeRef.current) {
      bladeRef.current.position.set(activeBladeX, 4.15, state.bladeZ);
      const mat = bladeRef.current.material as THREE.MeshBasicMaterial;
      if (mat && mat.color) {
        const s = state.bladeIntensity;
        mat.color.setRGB(s * 0.94, s * 0.96, s * 1.0);
      }
    }

    if (rimLeftRef.current) {
      const mat = rimLeftRef.current.material as THREE.MeshBasicMaterial;
      if (mat && mat.color) {
        const s = state.rimIntensity;
        mat.color.setRGB(s * 0.86, s * 0.9, s * 0.96);
      }
    }

    if (rimRightRef.current) {
      const mat = rimRightRef.current.material as THREE.MeshBasicMaterial;
      if (mat && mat.color) {
        const s = state.fillIntensity;
        mat.color.setRGB(s * 0.85, s * 0.89, s * 0.94);
      }
    }

    if (topKeyLightRef.current) {
      topKeyLightRef.current.position.set(activeBladeX * 0.9, 5.2, 1.4);
      topKeyLightRef.current.intensity = state.bladeIntensity * 14;
    }

    if (rimSpotRef.current) {
      rimSpotRef.current.intensity = state.rimIntensity * 18;
    }
  });

  return (
    <>
      <fog attach="fog" args={['#090B0E', 10, 28]} />

      {/* Physical Studio Lighting: calibrated key sweep + crisp rim */}
      <ambientLight intensity={0.04} color="#C4CBD2" />
      <spotLight
        ref={topKeyLightRef}
        position={[0, 5.2, 1.4]}
        angle={0.55}
        penumbra={0.85}
        intensity={45}
        distance={16}
        decay={1.8}
        color="#F3F5F7"
        castShadow={quality.shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0002}
      />
      <spotLight
        ref={rimSpotRef}
        position={[-4.5, 2.2, -3.5]}
        angle={0.62}
        penumbra={0.9}
        intensity={35}
        distance={16}
        decay={1.7}
        color="#C4CBD2"
      />

      {/* Photographic Automotive Studio PMREM Environment with Feathered Silk Softbox Scrims */}
      <Environment
        resolution={quality.envResolution}
        frames={dynamicEnvActive ? Infinity : 1}
        environmentIntensity={1.08}
      >
        {/* Broad Overhead Cyclorama Silk Fill (prevents metallic paint from crushing to flat black) */}
        <Lightformer
          form="rect"
          intensity={0.55}
          color="#46505B"
          position={[0, 7.2, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[22, 22, 1]}
        />

        {/* Primary Moving Overhead Silk Diffusion Softbox — glides velvety photographic highlights across hood & roof */}
        <mesh
          ref={bladeRef}
          position={[-5.5, 4.15, -1.6]}
          rotation={[Math.PI / 2, 0, 0.14]}
        >
          <planeGeometry args={[2.6, 12.5]} />
          <meshBasicMaterial
            map={scrimTex}
            color={[4.4, 4.6, 4.9]}
            transparent
            toneMapped={false}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Left Rear Sculptural Silk Rim Scrim */}
        <mesh
          ref={rimLeftRef}
          position={[-6.6, 1.75, -1.8]}
          rotation={[0, Math.PI / 2.35, 0]}
        >
          <planeGeometry args={[9.2, 2.2]} />
          <meshBasicMaterial
            map={scrimTex}
            color={[2.4, 2.55, 2.75]}
            transparent
            toneMapped={false}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Right Front Broad Flank Fill Scrim — reveals wide Turbo S rear hips, side intakes & center-lock wheels */}
        <mesh
          ref={rimRightRef}
          position={[6.4, 1.55, 2.8]}
          rotation={[0, -Math.PI / 2.2, 0]}
        >
          <planeGeometry args={[9.5, 2.4]} />
          <meshBasicMaterial
            map={scrimTex}
            color={[1.65, 1.75, 1.88]}
            transparent
            toneMapped={false}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Low Front Photographic Horizon Fill for crisp front splitter, intake & wheel legibility */}
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#C9D3DD"
          position={[0.8, 0.72, 7.8]}
          rotation={[0, Math.PI, 0]}
          scale={[14, 0.85, 1]}
        />

        {/* Subtle Cool Architectural Side Bounce */}
        <Lightformer
          form="rect"
          intensity={0.72}
          color="#768492"
          position={[0, 2.8, -8.5]}
          rotation={[0, 0, 0]}
          scale={[14, 2.2, 1]}
        />
      </Environment>

      {/* Spatial Architectural Typography Behind Vehicle */}
      <SpatialApexBackdrop opacity={backdropOpacity} isPortrait={isPortrait} />

      {/* Hero Liquid Chrome Porsche 911 Turbo S */}
      <ApexVehicle
        position={[0, 0, 0]}
        rotation={[0, 0.34, 0]}
        envIntensity={vehicleEnv}
        headlightIntensity={headlightVal}
        taillightIntensity={taillightVal}
        aoOpacity={0.95}
      />

      {/* Troweled Obsidian Studio Resin Floor with Micro-Roughness Scattering */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
        <planeGeometry args={[36, 36]} />
        <MeshReflectorMaterial
          mirror={0.44}
          blur={quality.reflectorBlur}
          resolution={quality.reflectorResolution}
          mixBlur={0.92}
          mixStrength={1.55}
          roughness={0.86}
          roughnessMap={floorRoughTex}
          depthScale={1.05}
          minDepthThreshold={0.45}
          maxDepthThreshold={1.35}
          color="#0A0C10"
          metalness={0.38}
        />
      </mesh>
    </>
  );
}
