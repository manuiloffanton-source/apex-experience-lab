import { useEffect, useMemo } from 'react';
import { MeshReflectorMaterial } from '@react-three/drei';
import { ResolvedQuality } from '../../core/quality';
import { createStudioFloorRoughnessMap } from '../../core/studioTextures';

interface AtelierEnvironmentProps {
  quality: ResolvedQuality;
  /** Kept in signature for timeline compatibility; scene stays in pure obsidian studio darkness */
  atelierRevealRef: React.MutableRefObject<number>;
}

/**
 * Pure Obsidian Dark Studio Floor:
 * Seamless ripple-free matte poured-resin studio surface fading naturally into infinite
 * obsidian darkness across all 6 Acts (no concrete hangar walls or ceiling).
 */
export function AtelierEnvironment({ quality }: AtelierEnvironmentProps) {
  const floorRoughMap = useMemo(() => createStudioFloorRoughnessMap(), []);

  useEffect(() => {
    return () => {
      floorRoughMap.dispose();
    };
  }, [floorRoughMap]);

  return (
    <group>
      {/* Seamless Ripple-Free Matte Obsidian Studio Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
        <planeGeometry args={[52, 52]} />
        <MeshReflectorMaterial
          mirror={0.38}
          blur={quality.reflectorBlur}
          resolution={quality.reflectorResolution}
          mixBlur={0.95}
          mixStrength={1.38}
          roughness={0.9}
          roughnessMap={floorRoughMap}
          depthScale={1.08}
          minDepthThreshold={0.45}
          maxDepthThreshold={1.4}
          color="#0A0C10"
          metalness={0.34}
        />
      </mesh>
    </group>
  );
}
