import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { MeshReflectorMaterial } from '@react-three/drei';
import { ResolvedQuality } from '../../core/quality';
import {
  createArchitecturalConcreteMap,
  createStudioFloorRoughnessMap,
} from '../../core/studioTextures';

interface ChamberArchitectureProps {
  quality: ResolvedQuality;
}

const COLUMN_Z_POSITIONS = [-9.2, -5.8, -2.4, 1.0, 4.4, 7.8];
const CEILING_LIGHT_Z = [-6.8, -3.4, 0.0, 3.4, 6.8];

/**
 * Monumental brutalist architectural sanctuary:
 * Board-formed dark architectural concrete monolith columns, recessed geometric
 * linear ceiling skylight baffles, circular machined titanium plinth inlay,
 * and micro-textured dark obsidian resin floor.
 */
export function ChamberArchitecture({ quality }: ChamberArchitectureProps) {
  const { materials, textures } = useMemo(() => {
    const concreteMaps = createArchitecturalConcreteMap();
    const floorRoughMap = createStudioFloorRoughnessMap();

    const concreteDark = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#8C949D'),
      map: concreteMaps.map,
      roughnessMap: concreteMaps.roughnessMap,
      roughness: 0.92,
      metalness: 0.08,
      envMapIntensity: 0.45,
    });

    const graphiteTrim = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#272E37'),
      roughness: 0.36,
      metalness: 0.78,
      envMapIntensity: 1.0,
    });

    const brushedTitanium = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#9AA6B0'),
      roughness: 0.22,
      metalness: 0.94,
      clearcoat: 0.45,
      envMapIntensity: 1.35,
    });

    const recessedLight = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#EDF2F8'),
      toneMapped: false,
    });

    const wallSlitLight = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ABB7C2'),
      toneMapped: false,
    });

    return {
      materials: {
        concreteDark,
        graphiteTrim,
        brushedTitanium,
        recessedLight,
        wallSlitLight,
      },
      textures: {
        concreteColor: concreteMaps.map,
        concreteRough: concreteMaps.roughnessMap,
        floorRoughMap,
      },
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
      Object.values(textures).forEach((t) => t.dispose());
    };
  }, [materials, textures]);

  return (
    <group>
      {/* Micro-Textured Reflective Obsidian Resin Gallery Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
        <planeGeometry args={[42, 42]} />
        <MeshReflectorMaterial
          mirror={0.48}
          blur={quality.reflectorBlur}
          resolution={quality.reflectorResolution}
          mixBlur={0.88}
          mixStrength={1.55}
          roughness={0.82}
          roughnessMap={textures.floorRoughMap}
          depthScale={1.0}
          minDepthThreshold={0.45}
          maxDepthThreshold={1.4}
          color="#0C0F14"
          metalness={0.44}
        />
      </mesh>

      {/* Circular Precision Plinth & Machined Titanium Hairline Ring */}
      <group position={[0, 0.002, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
          <ringGeometry args={[3.32, 3.36, 96]} />
          <primitive object={materials.brushedTitanium} attach="material" />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
          <ringGeometry args={[3.42, 3.85, 96]} />
          <primitive object={materials.graphiteTrim} attach="material" />
        </mesh>
      </group>

      {/* Left & Right Brutalist Monolith Colonnade */}
      {COLUMN_Z_POSITIONS.map((z) => (
        <group key={`col-pair-${z}`}>
          {/* Left monolith fin */}
          <mesh position={[-7.6, 3.4, z]} material={materials.concreteDark}>
            <boxGeometry args={[0.72, 6.8, 1.35]} />
          </mesh>
          <mesh position={[-7.22, 3.4, z]} material={materials.graphiteTrim}>
            <boxGeometry args={[0.04, 6.8, 0.08]} />
          </mesh>

          {/* Right monolith fin */}
          <mesh position={[7.6, 3.4, z]} material={materials.concreteDark}>
            <boxGeometry args={[0.72, 6.8, 1.35]} />
          </mesh>
          <mesh position={[7.22, 3.4, z]} material={materials.graphiteTrim}>
            <boxGeometry args={[0.04, 6.8, 0.08]} />
          </mesh>
        </group>
      ))}

      {/* Outer Dark Enclosure Walls */}
      <mesh position={[-9.2, 3.5, 0]} material={materials.concreteDark}>
        <boxGeometry args={[0.4, 7.2, 32]} />
      </mesh>
      <mesh position={[9.2, 3.5, 0]} material={materials.concreteDark}>
        <boxGeometry args={[0.4, 7.2, 32]} />
      </mesh>

      {/* Back & Front Monumental End Walls with Subtle Architectural Light Slits */}
      <mesh position={[0, 3.5, -13.2]} material={materials.concreteDark}>
        <boxGeometry args={[20, 7.2, 0.5]} />
      </mesh>
      <mesh position={[-3.4, 3.3, -12.92]} material={materials.wallSlitLight}>
        <planeGeometry args={[0.045, 5.4]} />
      </mesh>
      <mesh position={[3.4, 3.3, -12.92]} material={materials.wallSlitLight}>
        <planeGeometry args={[0.045, 5.4]} />
      </mesh>

      <mesh position={[0, 3.5, 13.8]} material={materials.concreteDark}>
        <boxGeometry args={[20, 7.2, 0.5]} />
      </mesh>

      {/* Ceiling Slab & Recessed Architectural Linear Skylight Baffles */}
      <mesh position={[0, 6.55, 0]} material={materials.concreteDark}>
        <boxGeometry args={[20, 0.4, 28]} />
      </mesh>

      {CEILING_LIGHT_Z.map((z) => (
        <group key={`ceiling-baffle-${z}`} position={[0, 6.18, z]}>
          {/* Architectural concrete coffer beams flanking each light bay */}
          <mesh position={[0, 0.06, -0.58]} material={materials.concreteDark}>
            <boxGeometry args={[14.4, 0.36, 0.34]} />
          </mesh>
          <mesh position={[0, 0.06, 0.58]} material={materials.concreteDark}>
            <boxGeometry args={[14.4, 0.36, 0.34]} />
          </mesh>
          {/* Recessed luminous light strip */}
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.14, 0]} material={materials.recessedLight}>
            <planeGeometry args={[9.4, 0.36]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
