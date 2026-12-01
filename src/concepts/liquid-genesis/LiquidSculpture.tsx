import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface LiquidSculptureProps {
  segments: number;
  visible: boolean;
  progressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}

/**
 * Museum-grade sculptural Liquid Chrome monolith.
 * Built from a high-subdivision aerodynamic twisted ribbon torus-knot with smooth
 * harmonic flow and exact finite-difference normal recomputation in GLSL,
 * creating razor-sharp dark-obsidian & molten-chrome light folds.
 */
export function LiquidSculpture({
  segments,
  visible,
  progressRef,
  reducedMotion,
}: LiquidSculptureProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const uniformsRef = useRef({
    uTime: { value: 0 },
    uTension: { value: 0 },
  });

  const geometry = useMemo(() => {
    const tubularSegments = Math.max(120, segments * 2);
    const radialSegments = Math.max(28, Math.floor(segments * 0.4));
    const geo = new THREE.TorusKnotGeometry(
      0.86,
      0.24,
      tubularSegments,
      radialSegments,
      2,
      3
    );
    // Elongate gently into sleek horizontal aerodynamic proportions
    geo.scale(1.18, 0.78, 0.86);
    return geo;
  }, [segments]);

  const material = useMemo(() => {
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#CFD7DF'),
      metalness: 1.0,
      roughness: 0.045,
      clearcoat: 1.0,
      clearcoatRoughness: 0.015,
      envMapIntensity: 1.9,
      reflectivity: 1.0,
      iridescence: 0.1,
      iridescenceIOR: 1.4,
    });

    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = uniformsRef.current.uTime;
      shader.uniforms.uTension = uniformsRef.current.uTension;

      shader.vertexShader = shader.vertexShader.replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform float uTension;

        // Smooth viscous molten-chrome harmonic flow (zero noisy artifacts)
        vec3 sculptDisplace(vec3 p, float t, float tension) {
          float amp = mix(1.0, 0.45, tension);
          float w1 = sin(p.x * 2.2 + t * 0.7) * cos(p.z * 1.9 - t * 0.45);
          float w2 = sin(p.y * 2.8 - p.x * 1.4 + t * 0.55) * 0.5;
          float ridge = sin(p.x * 1.4 + p.y * 1.1 + t * 0.35) * 0.35;

          float disp = (w1 * 0.085 + w2 * 0.055 + ridge * 0.04) * amp;
          vec3 dir = normalize(p + vec3(0.0001));
          vec3 sculpted = p + dir * disp;
          // Stretch subtly along the horizontal specular axis approaching the match cut
          sculpted.x *= 1.0 + tension * 0.16;
          sculpted.y *= 1.0 - tension * 0.1;
          return sculpted;
        }
        `
      );

      // Recompute exact tangent-space surface normals via finite differences
      shader.vertexShader = shader.vertexShader.replace(
        '#include <beginnormal_vertex>',
        `
        vec3 basePos = position;
        float eps = 0.012;
        vec3 nBase = normalize(normal);
        vec3 t1 = normalize(abs(nBase.y) < 0.92 ? cross(vec3(0.0, 1.0, 0.0), nBase) : cross(vec3(1.0, 0.0, 0.0), nBase));
        vec3 t2 = normalize(cross(nBase, t1));

        vec3 p0 = sculptDisplace(basePos, uTime, uTension);
        vec3 p1 = sculptDisplace(basePos + t1 * eps, uTime, uTension);
        vec3 p2 = sculptDisplace(basePos + t2 * eps, uTime, uTension);

        vec3 objectNormal = normalize(cross(p1 - p0, p2 - p0));
        if (dot(objectNormal, nBase) < 0.0) {
          objectNormal = -objectNormal;
        }
        `
      );

      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        vec3 transformed = p0;
        `
      );
    };

    mat.customProgramCacheKey = () => 'apex-liquid-chrome-monolith-v2';
    return mat;
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_, delta) => {
    if (!visible) return;
    const dt = Math.min(delta, 0.05);
    if (!reducedMotion) {
      uniformsRef.current.uTime.value += dt * 0.68;
    }
    const p = progressRef.current;
    const tension = THREE.MathUtils.clamp(p / 0.48, 0, 1);
    uniformsRef.current.uTension.value = tension;

    if (meshRef.current) {
      meshRef.current.rotation.y =
        THREE.MathUtils.lerp(-0.42, 0.48, THREE.MathUtils.smoothstep(p, 0, 0.5)) +
        (reducedMotion ? 0 : uniformsRef.current.uTime.value * 0.14);
      meshRef.current.rotation.x =
        0.18 + Math.sin(uniformsRef.current.uTime.value * 0.35) * 0.06;
      meshRef.current.position.y =
        1.14 + Math.sin(uniformsRef.current.uTime.value * 0.55) * 0.035;
    }
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={material}
      visible={visible}
      position={[0, 1.14, 0]}
      castShadow
    />
  );
}
