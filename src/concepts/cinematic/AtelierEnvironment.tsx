import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial } from '@react-three/drei';
import { ResolvedQuality } from '../../core/quality';
import {
  createArchitecturalConcreteMap,
  createStudioFloorRoughnessMap,
} from '../../core/studioTextures';

interface AtelierEnvironmentProps {
  quality: ResolvedQuality;
  /** 0 = chiaroscuro obsidian studio (Acts 01-04), 1 = monumental Tadao Ando / Porsche Museum Atelier (Act 06) */
  atelierRevealRef: React.MutableRefObject<number>;
}

const PIER_Z = [-9.6, -6.4, -3.2, 0.0, 3.2, 6.4, 9.6];
const SKYLIGHT_Z = [-7.2, -2.4, 2.4, 7.2];

/**
 * Monumental Architectural Gallery ("THE ATELIER") — Phase 02.1 GPU-Instanced Refinement:
 * - Visible cantilevered ceiling at y = 4.65m with 4 recessed glowing skylight coffers & dark steel beams
 * - Legible Tadao Ando board-formed architectural concrete colonnade batched into InstancedMeshes
 * - Uses 1 lightweight hemisphere gallery wash instead of 3 expensive per-pixel pointLights (keeps 100% draw calls low & frame rate high)
 * - Symmetrical rear architectural portal wall with recessed horizontal clerestory light band
 * - Ripple-free matte poured-resin studio floor & machined brushed-titanium circular plinth
 */
export function AtelierEnvironment({
  quality,
  atelierRevealRef,
}: AtelierEnvironmentProps) {
  const archGroupRef = useRef<THREE.Group>(null);
  const plinthRingRef = useRef<THREE.Group>(null);
  const galleryHemiRef = useRef<THREE.HemisphereLight>(null);

  const piersInstRef = useRef<THREE.InstancedMesh>(null);
  const chamfersInstRef = useRef<THREE.InstancedMesh>(null);
  const cofferBeamsInstRef = useRef<THREE.InstancedMesh>(null);
  const skylightsInstRef = useRef<THREE.InstancedMesh>(null);

  const { materials, geometries, textures } = useMemo(() => {
    const concreteMaps = createArchitecturalConcreteMap();
    const floorRoughMap = createStudioFloorRoughnessMap();

    const concreteWall = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#B4BDC7'),
      map: concreteMaps.map,
      roughnessMap: concreteMaps.roughnessMap,
      roughness: 0.88,
      metalness: 0.08,
      envMapIntensity: 0.55,
      emissive: new THREE.Color('#1B222C'),
      emissiveIntensity: 0.0,
    });

    const concreteDarkBeam = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1B2027'),
      roughness: 0.56,
      metalness: 0.42,
      envMapIntensity: 0.72,
    });

    const brushedSteel = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#323B45'),
      roughness: 0.28,
      metalness: 0.88,
      envMapIntensity: 1.15,
    });

    const brushedTitanium = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#B4BFC9'),
      roughness: 0.2,
      metalness: 0.95,
      clearcoat: 0.55,
      envMapIntensity: 1.4,
      transparent: true,
      opacity: 0.0,
    });

    const plinthBand = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1B2128'),
      roughness: 0.42,
      metalness: 0.68,
      transparent: true,
      opacity: 0.0,
    });

    const skylightEmissive = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#000000'),
      toneMapped: false,
    });

    const clerestoryEmissive = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#000000'),
      toneMapped: false,
    });

    const coveAccentEmissive = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#000000'),
      toneMapped: false,
    });

    const pierGeo = new THREE.BoxGeometry(0.92, 4.85, 1.48);
    const chamferGeo = new THREE.BoxGeometry(0.06, 4.85, 0.14);
    const cofferBeamGeo = new THREE.BoxGeometry(15.8, 0.48, 0.42);
    const skylightGeo = new THREE.PlaneGeometry(11.6, 1.18);

    return {
      materials: {
        concreteWall,
        concreteDarkBeam,
        brushedSteel,
        brushedTitanium,
        plinthBand,
        skylightEmissive,
        clerestoryEmissive,
        coveAccentEmissive,
      },
      geometries: {
        pierGeo,
        chamferGeo,
        cofferBeamGeo,
        skylightGeo,
      },
      textures: {
        concreteColor: concreteMaps.map,
        concreteRough: concreteMaps.roughnessMap,
        floorRoughMap,
      },
    };
  }, []);

  // Populate static architectural InstancedMeshes once (4 draw calls instead of 40!)
  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (piersInstRef.current && chamfersInstRef.current) {
      let idx = 0;
      for (const z of PIER_Z) {
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);

        dummy.position.set(-8.6, 2.4, z);
        dummy.updateMatrix();
        piersInstRef.current.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(-8.1, 2.4, z);
        dummy.updateMatrix();
        chamfersInstRef.current.setMatrixAt(idx, dummy.matrix);
        idx++;

        dummy.position.set(8.6, 2.4, z);
        dummy.updateMatrix();
        piersInstRef.current.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(8.1, 2.4, z);
        dummy.updateMatrix();
        chamfersInstRef.current.setMatrixAt(idx, dummy.matrix);
        idx++;
      }
      piersInstRef.current.instanceMatrix.needsUpdate = true;
      chamfersInstRef.current.instanceMatrix.needsUpdate = true;
    }

    if (cofferBeamsInstRef.current) {
      let idx = 0;
      for (const z of SKYLIGHT_Z) {
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);

        dummy.position.set(0, 4.52, z - 0.95);
        dummy.updateMatrix();
        cofferBeamsInstRef.current.setMatrixAt(idx++, dummy.matrix);

        dummy.position.set(0, 4.52, z + 0.95);
        dummy.updateMatrix();
        cofferBeamsInstRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      cofferBeamsInstRef.current.instanceMatrix.needsUpdate = true;
    }

    if (skylightsInstRef.current) {
      SKYLIGHT_Z.forEach((z, idx) => {
        dummy.position.set(0, 4.68, z);
        dummy.rotation.set(Math.PI / 2, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        skylightsInstRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      skylightsInstRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
      Object.values(geometries).forEach((g) => g.dispose());
      Object.values(textures).forEach((t) => t.dispose());
    };
  }, [materials, geometries, textures]);

  useFrame(() => {
    const reveal = atelierRevealRef.current;

    const sky = Math.pow(reveal, 1.2) * 1.18;
    materials.skylightEmissive.color.setRGB(sky * 0.92, sky * 0.95, sky * 1.0);

    const clere = Math.pow(reveal, 1.15) * 0.85;
    materials.clerestoryEmissive.color.setRGB(clere * 0.85, clere * 0.9, clere * 0.96);

    const cove = Math.pow(reveal, 1.3) * 0.44;
    materials.coveAccentEmissive.color.setRGB(cove * 0.78, cove * 0.84, cove * 0.92);

    materials.concreteWall.envMapIntensity = 0.08 + reveal * 0.92;
    materials.concreteWall.emissiveIntensity = reveal * 0.36;
    materials.brushedSteel.envMapIntensity = 0.14 + reveal * 1.2;

    if (galleryHemiRef.current) {
      galleryHemiRef.current.intensity = reveal * 0.58;
    }

    const plinthAlpha = THREE.MathUtils.smoothstep(reveal, 0.12, 0.72);
    materials.brushedTitanium.opacity = plinthAlpha * 0.95;
    materials.plinthBand.opacity = plinthAlpha * 0.88;

    if (plinthRingRef.current) {
      plinthRingRef.current.visible = plinthAlpha > 0.01;
    }
    if (archGroupRef.current) {
      archGroupRef.current.visible = reveal > 0.015;
    }
  });

  return (
    <group>
      {/* Seamless Ripple-Free Matte Architectural Resin / Poured Concrete Studio Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
        <planeGeometry args={[52, 52]} />
        <MeshReflectorMaterial
          mirror={0.38}
          blur={quality.reflectorBlur}
          resolution={quality.reflectorResolution}
          mixBlur={0.95}
          mixStrength={1.38}
          roughness={0.9}
          roughnessMap={textures.floorRoughMap}
          depthScale={1.08}
          minDepthThreshold={0.45}
          maxDepthThreshold={1.4}
          color="#0A0C10"
          metalness={0.34}
        />
      </mesh>

      {/* Circular Precision Machined Titanium Plinth (emerges smoothly in Acts 05-06) */}
      <group ref={plinthRingRef} position={[0, 0.002, 0]} visible={false}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
          <ringGeometry args={[3.42, 3.47, 112]} />
          <primitive object={materials.brushedTitanium} attach="material" />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
          <ringGeometry args={[3.52, 4.08, 112]} />
          <primitive object={materials.plinthBand} attach="material" />
        </mesh>
      </group>

      {/* Monumental Brutalist Atelier Gallery (GPU-Instanced for high FPS) */}
      <group ref={archGroupRef} visible={false}>
        {/* Single lightweight architectural gallery sky/floor fill (replaces 3 heavy per-pixel pointLights) */}
        <hemisphereLight
          ref={galleryHemiRef}
          args={['#D6E0EC', '#151920', 0]}
        />

        {/* Instanced Left & Right Concrete Piers (14 piers -> 1 draw call) */}
        <instancedMesh
          ref={piersInstRef}
          args={[geometries.pierGeo, materials.concreteWall, PIER_Z.length * 2]}
          frustumCulled={false}
        />
        {/* Instanced Brushed Steel Pier Chamfers (14 chamfers -> 1 draw call) */}
        <instancedMesh
          ref={chamfersInstRef}
          args={[geometries.chamferGeo, materials.brushedSteel, PIER_Z.length * 2]}
          frustumCulled={false}
        />

        {/* Deep Shadowed Perimeter Gallery Concrete Walls + Continuous Floor-Level Cove Reveal */}
        <mesh position={[-10.2, 2.5, 0]} material={materials.concreteWall}>
          <boxGeometry args={[0.45, 5.1, 28]} />
        </mesh>
        <mesh position={[10.2, 2.5, 0]} material={materials.concreteWall}>
          <boxGeometry args={[0.45, 5.1, 28]} />
        </mesh>
        <mesh position={[-9.95, 0.12, 0]} rotation={[0, Math.PI / 2, 0]} material={materials.coveAccentEmissive}>
          <planeGeometry args={[24, 0.05]} />
        </mesh>
        <mesh position={[9.95, 0.12, 0]} rotation={[0, -Math.PI / 2, 0]} material={materials.coveAccentEmissive}>
          <planeGeometry args={[24, 0.05]} />
        </mesh>

        {/* Rear Monumental Concrete Portal Wall with Symmetrical Recessed Horizontal Clerestory Cove */}
        <mesh position={[0, 2.5, -12.4]} material={materials.concreteWall}>
          <boxGeometry args={[21, 5.1, 0.6]} />
        </mesh>
        <mesh position={[-5.2, 2.35, -11.9]} material={materials.concreteWall}>
          <boxGeometry args={[1.35, 4.75, 0.9]} />
        </mesh>
        <mesh position={[5.2, 2.35, -11.9]} material={materials.concreteWall}>
          <boxGeometry args={[1.35, 4.75, 0.9]} />
        </mesh>
        <mesh position={[0, 4.18, -11.8]} material={materials.concreteDarkBeam}>
          <boxGeometry args={[17.2, 0.56, 0.95]} />
        </mesh>
        <mesh position={[0, 3.84, -12.06]} material={materials.clerestoryEmissive}>
          <planeGeometry args={[8.6, 0.12]} />
        </mesh>

        {/* Front Gallery Closing Wall */}
        <mesh position={[0, 2.5, 13.8]} material={materials.concreteWall}>
          <boxGeometry args={[21, 5.1, 0.6]} />
        </mesh>

        {/* VISIBLE Monumental Architectural Ceiling (y = 4.65m — crowns the top third of Act 06!) */}
        <mesh position={[0, 4.92, 0]} material={materials.concreteDarkBeam}>
          <boxGeometry args={[21, 0.36, 28]} />
        </mesh>

        {/* Longitudinal Side Brushed-Steel Gallery Trusses */}
        <mesh position={[-7.8, 4.54, 0]} material={materials.brushedSteel}>
          <boxGeometry args={[0.42, 0.44, 26]} />
        </mesh>
        <mesh position={[7.8, 4.54, 0]} material={materials.brushedSteel}>
          <boxGeometry args={[0.42, 0.44, 26]} />
        </mesh>

        {/* Instanced Skylight Coffer Beams (8 beams -> 1 draw call) */}
        <instancedMesh
          ref={cofferBeamsInstRef}
          args={[geometries.cofferBeamGeo, materials.concreteDarkBeam, SKYLIGHT_Z.length * 2]}
          frustumCulled={false}
        />
        {/* Instanced Recessed Luminous Skylight Diffusers (4 bays -> 1 draw call) */}
        <instancedMesh
          ref={skylightsInstRef}
          args={[geometries.skylightGeo, materials.skylightEmissive, SKYLIGHT_Z.length]}
          frustumCulled={false}
        />
      </group>
    </group>
  );
}
