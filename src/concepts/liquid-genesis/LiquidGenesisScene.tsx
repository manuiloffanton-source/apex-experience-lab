import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, MeshReflectorMaterial } from '@react-three/drei';
import { ApexVehicle } from '../../shared/ApexVehicle';
import { LiquidSculpture } from './LiquidSculpture';
import { ResolvedQuality } from '../../core/quality';
import { ViewportState } from '../../core/useViewport';

interface LiquidGenesisSceneProps {
  quality: ResolvedQuality;
  viewport: ViewportState;
  scrollProgressRef: React.MutableRefObject<number>;
  introOffsetRef: React.MutableRefObject<number>;
}

/**
 * Pure Obsidian Studio Rig for Concept B:
 * Both the Liquid Chrome Monolith (Act I) and the Sports Car (Act III) share
 * an identical pitch-dark obsidian studio PMREM environment with crisp ice-white
 * and cool-titanium sculptural softbox blades — eliminating white floor washout
 * and guaranteeing continuous reflection language across the Act II match cut.
 */
export function LiquidGenesisScene({
  quality,
  viewport,
  scrollProgressRef,
  introOffsetRef,
}: LiquidGenesisSceneProps) {
  const { camera } = useThree();
  const isPortrait = viewport.isMobile || viewport.isPortrait;

  const [stage, setStage] = useState<'liquid' | 'vehicle'>('liquid');
  const stageRef = useRef<'liquid' | 'vehicle'>('liquid');
  const [vehicleHeadlight, setVehicleHeadlight] = useState(0);
  const [vehicleEnv, setVehicleEnv] = useState(1.18);

  const camPos = useRef(
    new THREE.Vector3(isPortrait ? 0.35 : 0.85, 1.24, isPortrait ? 7.15 : 4.95)
  );
  const camTarget = useRef(new THREE.Vector3(0, 1.12, 0));

  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    persp.fov = isPortrait ? 44 : 35;
    persp.updateProjectionMatrix();
  }, [camera, isPortrait]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = scrollProgressRef.current;
    const introZ = introOffsetRef.current;

    const nextStage: 'liquid' | 'vehicle' = p < 0.5 ? 'liquid' : 'vehicle';
    if (nextStage !== stageRef.current) {
      stageRef.current = nextStage;
      setStage(nextStage);
    }

    let tx = 0;
    let ty = 1.12;
    let tz = 0;
    let cx = 0;
    let cy = 1.24;
    let cz = 4.95;

    if (p < 0.5) {
      // Act I (0.0 -> 0.5): Generous framing of the liquid chrome monolith, gliding into a macro horizon ridge
      const t = THREE.MathUtils.clamp(p / 0.5, 0, 1);
      const ease = t * t * (3 - 2 * t);

      const startX = isPortrait ? 0.35 : 0.85;
      const startY = isPortrait ? 1.34 : 1.24;
      const startZ = isPortrait ? 8.35 : 4.95;

      const macroX = 0.28;
      const macroY = 1.2;
      const macroZ = isPortrait ? 2.45 : 1.95;

      cx = THREE.MathUtils.lerp(startX, macroX, ease);
      cy = THREE.MathUtils.lerp(startY, macroY, ease);
      cz = THREE.MathUtils.lerp(startZ + introZ, macroZ, ease);

      tx = THREE.MathUtils.lerp(0, 0.1, ease);
      ty = THREE.MathUtils.lerp(1.12, 1.16, ease);
      tz = 0;
    } else {
      // Act III (0.5 -> 1.0): Match cut onto the sculpted front hood/fender ridge -> full hero 3/4 front stance
      const t = THREE.MathUtils.clamp((p - 0.5) / 0.5, 0, 1);
      const ease = 1 - Math.pow(1 - t, 3);

      const macroX = isPortrait ? 1.55 : 1.35;
      const macroY = isPortrait ? 0.94 : 0.84;
      const macroZ = isPortrait ? 2.55 : 1.95;

      const heroX = isPortrait ? 4.45 : 4.22;
      const heroY = isPortrait ? 1.72 : 1.18;
      const heroZ = isPortrait ? 7.15 : 5.05;

      cx = THREE.MathUtils.lerp(macroX, heroX, ease);
      cy = THREE.MathUtils.lerp(macroY, heroY, ease);
      cz = THREE.MathUtils.lerp(macroZ, heroZ, ease);

      tx = THREE.MathUtils.lerp(0.24, -0.04, ease);
      ty = THREE.MathUtils.lerp(0.66, 0.56, ease);
      tz = THREE.MathUtils.lerp(0.65, 0.05, ease);

      const targetHL = THREE.MathUtils.smoothstep(t, 0.12, 0.6) * 1.85;
      if (Math.abs(targetHL - vehicleHeadlight) > 0.04) {
        setVehicleHeadlight(targetHL);
      }
      const targetEnv = 1.08 + ease * 0.2;
      if (Math.abs(targetEnv - vehicleEnv) > 0.03) {
        setVehicleEnv(targetEnv);
      }
    }

    const damp = 1 - Math.exp(-dt * 9.5);
    camPos.current.lerp(new THREE.Vector3(cx, cy, cz), damp);
    camTarget.current.lerp(new THREE.Vector3(tx, ty, tz), damp);

    camera.position.copy(camPos.current);
    camera.lookAt(camTarget.current);
  });

  return (
    <>
      <fog attach="fog" args={['#090B0E', 11, 30]} />

      <ambientLight intensity={0.05} color="#C4CBD2" />
      <directionalLight position={[4.5, 6.5, 5.5]} intensity={1.35} color="#F3F5F7" />
      <spotLight
        position={[-5, 3.5, -3.5]}
        intensity={45}
        angle={0.58}
        penumbra={0.9}
        distance={18}
        color="#C4CBD2"
      />

      {/* Pure Dark Obsidian Studio PMREM Environment — razor-sharp Liquid Chrome blades, zero white floor washout */}
      <Environment resolution={quality.envResolution} frames={1} environmentIntensity={1.0}>
        {/* Deep Obsidian Studio Surround */}
        <Lightformer
          form="rect"
          intensity={0.18}
          color="#1A2027"
          position={[0, 7, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[20, 20, 1]}
        />
        {/* Primary Overhead Linear Specular Blade */}
        <Lightformer
          form="rect"
          intensity={5.6}
          color="#F3F5F7"
          position={[0.3, 4.5, 0.6]}
          rotation={[Math.PI / 2, 0, 0.12]}
          scale={[1.15, 11.5, 1]}
        />
        {/* Right Sculptural Horizon Ribbon */}
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#DCE3EA"
          position={[6.8, 1.7, 2.4]}
          rotation={[0, -Math.PI / 2.2, 0]}
          scale={[8.2, 0.45, 1]}
        />
        {/* Left Cool Titanium Rim Strip */}
        <Lightformer
          form="rect"
          intensity={3.1}
          color="#B9C4CE"
          position={[-6.8, 1.85, -1.8]}
          rotation={[0, Math.PI / 2.2, 0]}
          scale={[8.5, 0.55, 1]}
        />
        {/* Low Front Hairline Horizon Reflection */}
        <Lightformer
          form="rect"
          intensity={1.9}
          color="#F3F5F7"
          position={[0, 0.62, 7.6]}
          rotation={[0, Math.PI, 0]}
          scale={[13, 0.2, 1]}
        />
        {/* Subtle Back Architectural Accent */}
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#8E9CA8"
          position={[0, 2.6, -7.5]}
          rotation={[0, 0, 0]}
          scale={[9, 0.32, 1]}
        />
      </Environment>

      {/* Act I: Sculptural Liquid Chrome Monolith */}
      <LiquidSculpture
        segments={quality.liquidSegments}
        visible={stage === 'liquid'}
        progressRef={scrollProgressRef}
        reducedMotion={viewport.prefersReducedMotion}
      />

      {/* Act III: Engineered Automotive Surface (Front 3/4 facing hero camera) */}
      <ApexVehicle
        position={[0, 0, 0]}
        rotation={[0, 0.28, 0]}
        visible={stage === 'vehicle'}
        envIntensity={vehicleEnv}
        headlightIntensity={vehicleHeadlight}
        taillightIntensity={0.65}
        aoOpacity={0.92}
      />

      {/* Obsidian Studio Reflection Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}>
        <planeGeometry args={[36, 36]} />
        <MeshReflectorMaterial
          mirror={0.46}
          blur={quality.reflectorBlur}
          resolution={quality.reflectorResolution}
          mixBlur={0.92}
          mixStrength={1.5}
          roughness={0.82}
          depthScale={1.0}
          minDepthThreshold={0.45}
          maxDepthThreshold={1.35}
          color="#090B0E"
          metalness={0.45}
        />
      </mesh>
    </>
  );
}
