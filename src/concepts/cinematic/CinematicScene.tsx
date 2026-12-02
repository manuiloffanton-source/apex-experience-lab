import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { ApexVehicle } from '../../shared/ApexVehicle';
import { ResolvedQuality } from '../../core/quality';
import { ViewportState } from '../../core/useViewport';
import { createStudioScrimTexture } from '../../core/studioTextures';
import { AtelierEnvironment } from './AtelierEnvironment';
import { LiquidChromeBlade } from './LiquidChromeBlade';
import { evaluateCinematicState } from './cinematicTimeline';

interface CinematicSceneProps {
  quality: ResolvedQuality;
  viewport: ViewportState;
  scrollProgressRef: React.MutableRefObject<number>;
  introRevealRef: React.MutableRefObject<number>;
  isIntroPlaying: boolean;
  isScrolling: boolean;
}

/**
 * Spatial Architectural "APEX" Wordmark seated physically behind the Porsche 911 Turbo S
 * in Act 01 (THE AWAKENING) so the car roof, greenhouse, and mirrors naturally occlude the letters.
 */
function AwakeningApexWordmark({
  opacityRef,
  isPortrait,
}: {
  opacityRef: React.MutableRefObject<number>;
  isPortrait: boolean;
}) {
  const matRef = useRef<THREE.MeshBasicMaterial>(null);

  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const grad = ctx.createLinearGradient(0, 90, 0, 520);
      grad.addColorStop(0, 'rgba(243, 245, 247, 0.34)');
      grad.addColorStop(0.55, 'rgba(196, 203, 210, 0.22)');
      grad.addColorStop(1, 'rgba(104, 118, 128, 0.03)');

      ctx.fillStyle = grad;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '300 340px "Space Grotesk", "Helvetica Neue", Arial, sans-serif';

      const letters = ['A', 'P', 'E', 'X'];
      const spacing = 400;
      const startX = canvas.width / 2 - ((letters.length - 1) * spacing) / 2;
      letters.forEach((char, idx) => {
        ctx.fillText(char, startX + idx * spacing, 310);
      });
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  useFrame(() => {
    if (!matRef.current) return;
    matRef.current.opacity = opacityRef.current;
    matRef.current.visible = opacityRef.current > 0.01;
  });

  // Positioned cleanly behind the car along -Z facing Act 01's front-central hero camera
  return (
    <mesh position={isPortrait ? [0, 2.25, -3.55] : [0, 1.56, -3.45]} renderOrder={0}>
      <planeGeometry args={isPortrait ? [4.95, 1.55] : [7.6, 2.38]} />
      <meshBasicMaterial
        ref={matRef}
        map={texture}
        transparent
        opacity={0}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

export function CinematicScene({
  quality,
  viewport,
  scrollProgressRef,
  introRevealRef,
  isIntroPlaying,
  isScrolling,
}: CinematicSceneProps) {
  const { camera } = useThree();
  const isPortrait = viewport.isMobile || viewport.isPortrait;

  const overheadScrimRef = useRef<THREE.Mesh>(null);
  const leftScrimRef = useRef<THREE.Mesh>(null);
  const rightScrimRef = useRef<THREE.Mesh>(null);
  const keySpotRef = useRef<THREE.SpotLight>(null);

  const apexOpacityRef = useRef(0.8);
  const atelierRevealRef = useRef(0);
  const liquidProgressRef = useRef(0);
  const liquidOpacityRef = useRef(0);

  const [vehicleEnv, setVehicleEnv] = useState(1.1);
  const [headlightVal, setHeadlightVal] = useState(1.8);
  const [taillightVal, setTaillightVal] = useState(0.8);

  const lastVehiclePropsRef = useRef({ env: 1.1, hl: 1.8, tl: 0.8 });

  // Quaternion & damped vector state for cinema motion-control camera smoothness
  const currentPos = useRef(new THREE.Vector3(0.28, 1.12, 5.45));
  const currentQuat = useRef(new THREE.Quaternion());
  const desiredPos = useMemo(() => new THREE.Vector3(), []);
  const desiredTarget = useMemo(() => new THREE.Vector3(), []);
  const lookMatrix = useMemo(() => new THREE.Matrix4(), []);
  const targetQuat = useMemo(() => new THREE.Quaternion(), []);
  const upAxis = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const initializedRef = useRef(false);

  const scrimTex = useMemo(() => createStudioScrimTexture(), []);

  useEffect(() => {
    return () => {
      scrimTex.dispose();
    };
  }, [scrimTex]);

  // Snap camera cleanly on orientation / mobile-desktop switch
  useEffect(() => {
    const evalState = evaluateCinematicState(
      scrollProgressRef.current,
      isPortrait,
      introRevealRef.current,
      desiredPos,
      desiredTarget
    );
    currentPos.current.copy(evalState.cameraPos);
    camera.position.copy(evalState.cameraPos);
    lookMatrix.lookAt(evalState.cameraPos, evalState.cameraTarget, upAxis);
    currentQuat.current.setFromRotationMatrix(lookMatrix);
    camera.quaternion.copy(currentQuat.current);
    const persp = camera as THREE.PerspectiveCamera;
    persp.fov = evalState.fov;
    persp.updateProjectionMatrix();
    initializedRef.current = true;
  }, [camera, isPortrait, scrollProgressRef, introRevealRef, desiredPos, desiredTarget, lookMatrix, upAxis]);

  // Update PMREM reflections dynamically during opening light wake or active scrolling; freeze when idle for GPU efficiency
  const dynamicEnv =
    (isIntroPlaying || isScrolling) && quality.dynamicEnvFrames !== 1;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const evalState = evaluateCinematicState(
      scrollProgressRef.current,
      isPortrait,
      introRevealRef.current,
      desiredPos,
      desiredTarget
    );

    // Smooth motion-control damping (instant snap if reduced motion enabled)
    const damp = viewport.prefersReducedMotion
      ? 1
      : 1 - Math.exp(-dt * 7.8);

    if (!initializedRef.current) {
      currentPos.current.copy(evalState.cameraPos);
      lookMatrix.lookAt(evalState.cameraPos, evalState.cameraTarget, upAxis);
      currentQuat.current.setFromRotationMatrix(lookMatrix);
      initializedRef.current = true;
    } else {
      currentPos.current.lerp(evalState.cameraPos, damp);
      lookMatrix.lookAt(currentPos.current, evalState.cameraTarget, upAxis);
      targetQuat.setFromRotationMatrix(lookMatrix);
      currentQuat.current.slerp(targetQuat, damp);
    }

    camera.position.copy(currentPos.current);
    camera.quaternion.copy(currentQuat.current);

    const persp = camera as THREE.PerspectiveCamera;
    if (Math.abs(persp.fov - evalState.fov) > 0.03) {
      persp.fov = THREE.MathUtils.lerp(persp.fov, evalState.fov, damp);
      persp.updateProjectionMatrix();
    }

    // Drive spatial wordmark, Atelier architecture & Liquid Chrome transition refs without React re-renders
    apexOpacityRef.current = evalState.apexBackdropOpacity;
    atelierRevealRef.current = evalState.atelierReveal;
    liquidProgressRef.current = evalState.liquidBladeProgress;
    liquidOpacityRef.current = evalState.liquidBladeOpacity;

    // Animate photographic silk scrim softboxes smoothly inside PMREM environment
    if (overheadScrimRef.current) {
      overheadScrimRef.current.position.set(evalState.scrimX, 4.35, evalState.scrimZ);
      const mat = overheadScrimRef.current.material as THREE.MeshBasicMaterial;
      const s = evalState.scrimIntensity;
      mat.color.setRGB(s * 0.94, s * 0.96, s * 1.0);
    }

    if (leftScrimRef.current) {
      const mat = leftScrimRef.current.material as THREE.MeshBasicMaterial;
      const s = evalState.flankIntensity * 1.1;
      mat.color.setRGB(s * 0.9, s * 0.94, s * 1.0);
    }

    if (rightScrimRef.current) {
      const mat = rightScrimRef.current.material as THREE.MeshBasicMaterial;
      const s = evalState.flankIntensity * 0.92;
      mat.color.setRGB(s * 0.92, s * 0.95, s * 1.0);
    }

    if (keySpotRef.current) {
      keySpotRef.current.position.set(...evalState.keyLightPos);
      keySpotRef.current.intensity = evalState.keyLightIntensity;
    }

    // Throttled vehicle PBR uniform updates only when visibly changed
    const last = lastVehiclePropsRef.current;
    if (Math.abs(evalState.vehicleEnvIntensity - last.env) > 0.025) {
      last.env = evalState.vehicleEnvIntensity;
      setVehicleEnv(evalState.vehicleEnvIntensity);
    }
    if (Math.abs(evalState.headlightIntensity - last.hl) > 0.04) {
      last.hl = evalState.headlightIntensity;
      setHeadlightVal(evalState.headlightIntensity);
    }
    if (Math.abs(evalState.taillightIntensity - last.tl) > 0.04) {
      last.tl = evalState.taillightIntensity;
      setTaillightVal(evalState.taillightIntensity);
    }
  });

  return (
    <>
      <fog attach="fog" args={['#090B0E', 13, 34]} />

      {/* Calibrated Automotive Cinema Key & Rim Illumination */}
      <ambientLight intensity={0.05} color="#C4CBD2" />
      <spotLight
        ref={keySpotRef}
        position={[1.4, 5.5, 2.6]}
        angle={0.58}
        penumbra={0.88}
        intensity={58}
        distance={20}
        decay={1.65}
        color="#F3F5F7"
        castShadow={quality.shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0002}
      />
      <spotLight
        position={[-5.2, 3.2, -4.4]}
        angle={0.65}
        penumbra={0.92}
        intensity={44}
        distance={22}
        decay={1.7}
        color="#C4CBD2"
      />
      <directionalLight position={[4.5, 5.5, 5.0]} intensity={0.75} color="#E6EDF4" />

      {/* Feathered Silk Studio & Atelier PMREM Environment */}
      <Environment
        resolution={quality.envResolution}
        frames={dynamicEnv ? Infinity : 1}
        environmentIntensity={1.08}
      >
        {/* Broad Overhead Cyclorama Diffusion Dome — preserves rich GT Silver Metallic midtones */}
        <Lightformer
          form="rect"
          intensity={0.56}
          color="#46505C"
          position={[0, 7.4, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[24, 26, 1]}
        />

        {/* Primary Moving Overhead Photographic Silk Softbox */}
        <mesh
          ref={overheadScrimRef}
          position={[0.15, 4.35, 0.8]}
          rotation={[Math.PI / 2, 0, 0.1]}
        >
          <planeGeometry args={[2.8, 13.0]} />
          <meshBasicMaterial
            map={scrimTex}
            color={[4.4, 4.6, 4.9]}
            transparent
            toneMapped={false}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Left Sculptural Silk Flank Scrim */}
        <mesh
          ref={leftScrimRef}
          position={[-6.8, 1.75, -0.5]}
          rotation={[0, Math.PI / 2.25, 0]}
        >
          <planeGeometry args={[11.5, 2.4]} />
          <meshBasicMaterial
            map={scrimTex}
            color={[2.2, 2.35, 2.5]}
            transparent
            toneMapped={false}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Right Sculptural Silk Flank Scrim — highlights 20" center-lock wheel, PCCB rotor & side scoop */}
        <mesh
          ref={rightScrimRef}
          position={[6.8, 1.6, 0.8]}
          rotation={[0, -Math.PI / 2.25, 0]}
        >
          <planeGeometry args={[12.0, 2.5]} />
          <meshBasicMaterial
            map={scrimTex}
            color={[1.95, 2.05, 2.2]}
            transparent
            toneMapped={false}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Front Horizon Bounce for active splitter & Matrix LED glazing */}
        <Lightformer
          form="rect"
          intensity={1.55}
          color="#D2DCE6"
          position={[0.4, 0.78, 8.2]}
          rotation={[0, Math.PI, 0]}
          scale={[14, 0.9, 1]}
        />

        {/* Rear Architectural Skylight & Wall Slit Reflection Strip */}
        <Lightformer
          form="rect"
          intensity={1.35}
          color="#B5C0CC"
          position={[0, 2.5, -9.0]}
          rotation={[0, 0, 0]}
          scale={[12, 1.4, 1]}
        />
      </Environment>

      {/* Spatial Occluded APEX Wordmark (Act 01) */}
      <AwakeningApexWordmark opacityRef={apexOpacityRef} isPortrait={isPortrait} />

      {/* Progressive Brutalist Atelier Gallery & Seamless Obsidian Resin Floor */}
      <AtelierEnvironment quality={quality} atelierRevealRef={atelierRevealRef} />

      {/* Stable Physical Hero Subject — Porsche 911 Turbo S (992) never rotates; camera choreographs around it */}
      <ApexVehicle
        position={[0, 0, 0]}
        rotation={[0, 0, 0]}
        envIntensity={vehicleEnv}
        headlightIntensity={headlightVal}
        taillightIntensity={taillightVal}
        aoOpacity={0.95}
      />

      {/* Sculptural Liquid Chrome Aerodynamic Ribbon Transition (Act 03 -> Act 04) */}
      <LiquidChromeBlade
        progressRef={liquidProgressRef}
        opacityRef={liquidOpacityRef}
        reducedMotion={viewport.prefersReducedMotion}
      />
    </>
  );
}
