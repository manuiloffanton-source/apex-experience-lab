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
 * in Act 01 (THE AWAKENING). Scaled specifically for portrait widths (320..430px) so
 * all four letters A P E X sit with generous side margins and zero right-edge clipping.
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
      grad.addColorStop(0, 'rgba(243, 245, 247, 0.36)');
      grad.addColorStop(0.55, 'rgba(196, 203, 210, 0.22)');
      grad.addColorStop(1, 'rgba(104, 118, 128, 0.03)');

      ctx.fillStyle = grad;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '300 330px "Space Grotesk", "Helvetica Neue", Arial, sans-serif';

      const letters = ['A', 'P', 'E', 'X'];
      const spacing = 380;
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

  // Portrait plane width 3.85m guarantees full A P E X visibility even at 320px width
  return (
    <mesh position={isPortrait ? [0, 2.22, -3.55] : [0, 1.56, -3.45]} renderOrder={0}>
      <planeGeometry args={isPortrait ? [3.85, 1.2] : [7.2, 2.25]} />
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
  const domeFillRef = useRef<THREE.Mesh>(null);
  const keySpotRef = useRef<THREE.SpotLight>(null);

  const apexOpacityRef = useRef(0.85);
  const atelierRevealRef = useRef(0);
  const liquidProgressRef = useRef(0);
  const liquidOpacityRef = useRef(0);

  const [vehicleEnv, setVehicleEnv] = useState(0.88);
  const [headlightVal, setHeadlightVal] = useState(1.8);
  const [taillightVal, setTaillightVal] = useState(0.85);

  const lastVehiclePropsRef = useRef({ env: 0.88, hl: 1.8, tl: 0.85 });

  const currentPos = useRef(new THREE.Vector3(0.0, 0.96, 5.95));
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

    const damp = viewport.prefersReducedMotion
      ? 1
      : 1 - Math.exp(-dt * 8.0);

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

    apexOpacityRef.current = evalState.apexBackdropOpacity;
    atelierRevealRef.current = evalState.atelierReveal;
    liquidProgressRef.current = evalState.liquidBladeProgress;
    liquidOpacityRef.current = evalState.liquidBladeOpacity;

    // Dynamic chiaroscuro -> studio canopy silk softbox evolution
    if (overheadScrimRef.current) {
      overheadScrimRef.current.position.set(evalState.scrimX, 4.35, evalState.scrimZ);
      overheadScrimRef.current.scale.set(evalState.scrimWidth / 2.8, 1, 1);
      const mat = overheadScrimRef.current.material as THREE.MeshBasicMaterial;
      const s = evalState.scrimIntensity;
      mat.color.setRGB(s * 0.94, s * 0.96, s * 1.0);
    }

    if (domeFillRef.current) {
      const mat = domeFillRef.current.material as THREE.MeshBasicMaterial;
      const d = evalState.domeFillIntensity;
      mat.color.setRGB(d * 0.42, d * 0.48, d * 0.56);
    }

    if (leftScrimRef.current) {
      const mat = leftScrimRef.current.material as THREE.MeshBasicMaterial;
      const s = evalState.flankIntensity * 1.08;
      mat.color.setRGB(s * 0.9, s * 0.94, s * 1.0);
    }

    if (rightScrimRef.current) {
      const mat = rightScrimRef.current.material as THREE.MeshBasicMaterial;
      const s = evalState.flankIntensity * 0.94;
      mat.color.setRGB(s * 0.92, s * 0.95, s * 1.0);
    }

    if (keySpotRef.current) {
      keySpotRef.current.position.set(...evalState.keyLightPos);
      keySpotRef.current.intensity = evalState.keyLightIntensity;
    }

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
      <fog attach="fog" args={['#090B0E', 14, 34]} />

      {/* Calibrated Automotive Cinema Illumination (strictly focused on vehicle — zero stray floor hotspots) */}
      <ambientLight intensity={0.04} color="#C4CBD2" />
      <spotLight
        ref={keySpotRef}
        position={[0.0, 5.8, 0.8]}
        angle={0.44}
        penumbra={0.95}
        intensity={42}
        distance={16}
        decay={1.85}
        color="#F3F5F7"
        castShadow={quality.shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0002}
      />
      <spotLight
        position={[0.0, 4.6, -5.4]}
        angle={0.48}
        penumbra={0.95}
        intensity={24}
        distance={18}
        decay={1.85}
        color="#C4CBD2"
      />
      <directionalLight position={[4.2, 5.8, 4.6]} intensity={0.62} color="#E6EDF4" />

      {/* Feathered Silk Studio & Atelier PMREM Environment */}
      <Environment
        resolution={quality.envResolution}
        frames={dynamicEnv ? Infinity : 1}
        environmentIntensity={1.06}
      >
        {/* Dynamic Studio Dome Fill — restrained chiaroscuro at 0%, rich metallic fill from 6%..100% */}
        <mesh ref={domeFillRef} position={[0, 7.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[24, 26]} />
          <meshBasicMaterial color={[0.25, 0.28, 0.33]} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>

        {/* Primary Overhead Longitudinal Silk Diffusion Softbox */}
        <mesh
          ref={overheadScrimRef}
          position={[-0.35, 4.35, 1.45]}
          rotation={[Math.PI / 2, 0, 0.08]}
        >
          <planeGeometry args={[2.8, 13.0]} />
          <meshBasicMaterial
            map={scrimTex}
            color={[3.6, 3.75, 3.95]}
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
            color={[1.2, 1.28, 1.38]}
            transparent
            toneMapped={false}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Right Sculptural Silk Flank Scrim */}
        <mesh
          ref={rightScrimRef}
          position={[6.8, 1.6, 0.8]}
          rotation={[0, -Math.PI / 2.25, 0]}
        >
          <planeGeometry args={[12.0, 2.5]} />
          <meshBasicMaterial
            map={scrimTex}
            color={[1.1, 1.18, 1.26]}
            transparent
            toneMapped={false}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Low Front Photographic Horizon Fill */}
        <Lightformer
          form="rect"
          intensity={1.35}
          color="#D2DCE6"
          position={[0.2, 0.78, 8.4]}
          rotation={[0, Math.PI, 0]}
          scale={[14, 0.85, 1]}
        />

        {/* Rear Architectural Clerestory Reflection Strip */}
        <Lightformer
          form="rect"
          intensity={1.3}
          color="#B8C4D0"
          position={[0, 2.6, -9.2]}
          rotation={[0, 0, 0]}
          scale={[12, 1.35, 1]}
        />
      </Environment>

      {/* Spatial Occluded APEX Wordmark (Act 01) */}
      <AwakeningApexWordmark opacityRef={apexOpacityRef} isPortrait={isPortrait} />

      {/* Monumental Brutalist Atelier Gallery & Ripple-Free Matte Resin Floor */}
      <AtelierEnvironment quality={quality} atelierRevealRef={atelierRevealRef} />

      {/* Stable Physical Hero Subject — Porsche 911 Turbo S (992) with APEX Show Plate & Cold Slate Interior */}
      <ApexVehicle
        position={[0, 0, 0]}
        rotation={[0, 0, 0]}
        envIntensity={vehicleEnv}
        headlightIntensity={headlightVal}
        taillightIntensity={taillightVal}
        aoOpacity={0.95}
      />

      {/* Sculptural Twin-Fold Liquid Chrome Aerodynamic Ribbon Transition (peaks at 50%) */}
      <LiquidChromeBlade
        progressRef={liquidProgressRef}
        opacityRef={liquidOpacityRef}
        reducedMotion={viewport.prefersReducedMotion}
      />
    </>
  );
}
