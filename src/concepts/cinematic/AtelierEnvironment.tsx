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
  /** 0 = pitch obsidian studio (Acts 01-04), 1 = full monumental APEX Atelier gallery (Act 06) */
  atelierRevealRef: React.MutableRefObject<number>;
}

const MONOLITH_Z = [-10.5, -7.0, -3.5, 0.0, 3.5, 7.0, 10.5];
const SKYLIGHT_Z = [-8.0, -4.0, 0.0, 4.0, 8.0];

/**
 * Progressive Brutalist Automotive Gallery ("THE ATELIER"):
 * Seamless troweled dark obsidian studio floor persists across all 6 Acts,
 * while board-formed dark concrete colonnades, cantilevered dark steel roof trusses,
 * recessed linear skylights, brushed titanium circular plinth, and twin architectural
 * wall slits progressively awaken from Act 05 into monumental Act 06 scale.
 */
export function AtelierEnvironment({
  quality,
  atelierRevealRef,
}: AtelierEnvironmentProps) {
  const archGroupRef = useRef<THREE.Group>(null);
  const plinthRingRef = useRef<THREE.Group>(null);

  const { materials, textures } = useMemo(() => {
    const concreteMaps = createArchitecturalConcreteMap();
    const floorRoughMap = createStudioFloorRoughnessMap();

    const concreteWall = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#7C848D'),
      map: concreteMaps.map,
      roughnessMap: concreteMaps.roughnessMap,
      roughness: 0.92,
      metalness: 0.08,
      envMapIntensity: 0.35,
    });

    const darkSteel = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1B2027'),
      roughness: 0.34,
      metalness: 0.82,
      envMapIntensity: 0.85,
    });

    const brushedTitanium = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#A6B2BC'),
      roughness: 0.2,
      metalness: 0.95,
      clearcoat: 0.5,
      envMapIntensity: 1.35,
      transparent: true,
      opacity: 0.0,
    });

    const plinthBand = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1A2027'),
      roughness: 0.38,
      metalness: 0.72,
      transparent: true,
      opacity: 0.0,
    });

    const skylightEmissive = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#000000'),
      toneMapped: false,
    });

    const wallSlitEmissive = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#000000'),
      toneMapped: false,
    });

    return {
      materials: {
        concreteWall,
        darkSteel,
        brushedTitanium,
        plinthBand,
        skylightEmissive,
        wallSlitEmissive,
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

  useFrame(() => {
    const reveal = atelierRevealRef.current;

    // Monumental architectural lights & titanium plinth awaken seamlessly toward Act 06
    const sky = Math.pow(reveal, 1.35) * 0.92;
    materials.skylightEmissive.color.setRGB(sky * 0.92, sky * 0.95, sky * 1.0);

    const slit = Math.pow(reveal, 1.15) * 0.72;
    materials.wallSlitEmissive.color.setRGB(slit * 0.78, slit * 0.83, slit * 0.88);

    materials.concreteWall.envMapIntensity = 0.06 + reveal * 0.52;
    materials.darkSteel.envMapIntensity = 0.1 + reveal * 0.95;

    // Circular precision titanium plinth fades in gently from Act 05 into Act 06
    const plinthAlpha = THREE.MathUtils.smoothstep(reveal, 0.15, 0.78);
    materials.brushedTitanium.opacity = plinthAlpha * 0.95;
    materials.plinthBand.opacity = plinthAlpha * 0.85;

    if (plinthRingRef.current) {
      plinthRingRef.current.visible = plinthAlpha > 0.01;
    }
    if (archGroupRef.current) {
      archGroupRef.current.visible = reveal > 0.015;
    }
  });

  return (
    <group>
      {/* Continuous Seamless Troweled Obsidian Resin Studio Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
        <planeGeometry args={[48, 48]} />
        <MeshReflectorMaterial
          mirror={0.44}
          blur={quality.reflectorBlur}
          resolution={quality.reflectorResolution}
          mixBlur={0.92}
          mixStrength={1.5}
          roughness={0.86}
          roughnessMap={textures.floorRoughMap}
          depthScale={1.05}
          minDepthThreshold={0.45}
          maxDepthThreshold={1.38}
          color="#0A0C10"
          metalness={0.38}
        />
      </mesh>

      {/* Circular Precision Machined Titanium Plinth (emerges in Acts 05-06) */}
      <group ref={plinthRingRef} position={[0, 0.002, 0]} visible={false}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
          <ringGeometry args={[3.45, 3.49, 96]} />
          <primitive object={materials.brushedTitanium} attach="material" />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
          <ringGeometry args={[3.55, 4.02, 96]} />
          <primitive object={materials.plinthBand} attach="material" />
        </mesh>
      </group>

      {/* Monumental Brutalist Atelier Architecture (Awakens smoothly in Acts 05 & 06) */}
      <group ref={archGroupRef} visible={false}>
        {/* Left & Right Board-Formed Concrete Monolith Colonnade + Brushed Steel Reveal Fins */}
        {MONOLITH_Z.map((z) => (
          <group key={`atelier-monolith-${z}`}>
            <mesh position={[-8.6, 4.0, z]} material={materials.concreteWall}>
              <boxGeometry args={[0.88, 8.0, 1.55]} />
            </mesh>
            <mesh position={[-8.12, 4.0, z]} material={materials.darkSteel}>
              <boxGeometry args={[0.06, 8.0, 0.12]} />
            </mesh>

            <mesh position={[8.6, 4.0, z]} material={materials.concreteWall}>
              <boxGeometry args={[0.88, 8.0, 1.55]} />
            </mesh>
            <mesh position={[8.12, 4.0, z]} material={materials.darkSteel}>
              <boxGeometry args={[0.06, 8.0, 0.12]} />
            </mesh>
          </group>
        ))}

        {/* Architectural Perimeter Gallery Walls */}
        <mesh position={[-10.6, 4.1, 0]} material={materials.concreteWall}>
          <boxGeometry args={[0.5, 8.4, 34]} />
        </mesh>
        <mesh position={[10.6, 4.1, 0]} material={materials.concreteWall}>
          <boxGeometry args={[0.5, 8.4, 34]} />
        </mesh>

        {/* Rear Monumental End Wall + Twin Architectural Vertical Light Slits */}
        <mesh position={[0, 4.1, -14.8]} material={materials.concreteWall}>
          <boxGeometry args={[22, 8.4, 0.6]} />
        </mesh>
        <mesh position={[-3.9, 3.8, -14.44]} material={materials.wallSlitEmissive}>
          <planeGeometry args={[0.055, 6.2]} />
        </mesh>
        <mesh position={[3.9, 3.8, -14.44]} material={materials.wallSlitEmissive}>
          <planeGeometry args={[0.055, 6.2]} />
        </mesh>
        {/* Cantilevered dark steel architectural lintel beam across back wall */}
        <mesh position={[0, 6.9, -14.2]} material={materials.darkSteel}>
          <boxGeometry args={[17.2, 0.48, 0.85]} />
        </mesh>

        {/* Front Gallery Wall */}
        <mesh position={[0, 4.1, 15.2]} material={materials.concreteWall}>
          <boxGeometry args={[22, 8.4, 0.6]} />
        </mesh>

        {/* Ceiling Slab & 5 Recessed Linear Architectural Skylight Coffers */}
        <mesh position={[0, 7.65, 0]} material={materials.concreteWall}>
          <boxGeometry args={[22, 0.45, 32]} />
        </mesh>
        {SKYLIGHT_Z.map((z) => (
          <group key={`atelier-sky-${z}`} position={[0, 7.22, z]}>
            <mesh position={[0, 0.08, -0.68]} material={materials.darkSteel}>
              <boxGeometry args={[16.2, 0.44, 0.32]} />
            </mesh>
            <mesh position={[0, 0.08, 0.68]} material={materials.darkSteel}>
              <boxGeometry args={[16.2, 0.44, 0.32]} />
            </mesh>
            <mesh
              rotation={[Math.PI / 2, 0, 0]}
              position={[0, 0.18, 0]}
              material={materials.skylightEmissive}
            >
              <planeGeometry args={[11.2, 0.42]} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
