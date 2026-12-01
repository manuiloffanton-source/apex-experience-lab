import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

interface SpatialApexBackdropProps {
  opacity: number;
  isPortrait: boolean;
}

/**
 * Monumental architectural "APEX" spatial plane positioned behind the vehicle
 * and aligned perpendicular to the hero 3/4 camera axis so all four letters sit
 * symmetrically behind the car roofline with true physical occlusion on desktop & mobile.
 */
export function SpatialApexBackdrop({ opacity, isPortrait }: SpatialApexBackdropProps) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 768;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const grad = ctx.createLinearGradient(0, 140, 0, 580);
      grad.addColorStop(0, 'rgba(243, 245, 247, 0.32)');
      grad.addColorStop(0.55, 'rgba(196, 203, 210, 0.2)');
      grad.addColorStop(1, 'rgba(104, 118, 128, 0.03)');

      ctx.fillStyle = grad;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '300 320px "Space Grotesk", "Helvetica Neue", Arial, sans-serif';

      const letters = ['A', 'P', 'E', 'X'];
      const spacing = 365;
      const startX = canvas.width / 2 - ((letters.length - 1) * spacing) / 2;
      letters.forEach((char, idx) => {
        ctx.fillText(char, startX + idx * spacing, 330);
      });

      ctx.strokeStyle = 'rgba(196, 203, 210, 0.16)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(520, 520);
      ctx.lineTo(1528, 520);
      ctx.stroke();

      ctx.fillStyle = 'rgba(196, 203, 210, 0.32)';
      ctx.font = '400 26px "JetBrains Mono", monospace';
      ctx.fillText('B E Y O N D   T H E   S U R F A C E', canvas.width / 2, 570);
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

  // Hero camera sits along (+4.2, y, +5.0) -> yaw ~ 0.69 rad.
  // Place plane opposite the camera vector at (-2.4, y, -2.9) facing the camera cleanly!
  return (
    <mesh
      position={isPortrait ? [-2.15, 2.35, -3.15] : [-2.35, 1.72, -2.85]}
      rotation={[0, isPortrait ? 0.59 : 0.69, 0]}
      renderOrder={0}
    >
      <planeGeometry args={isPortrait ? [4.6, 1.72] : [6.6, 2.48]} />
      <meshBasicMaterial
        map={texture}
        transparent
        opacity={opacity}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}
