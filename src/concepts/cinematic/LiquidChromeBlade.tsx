import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';

interface LiquidChromeBladeProps {
  /** 0..1 sweep progress across Act 03 -> Act 04 boundary */
  progressRef: React.MutableRefObject<number>;
  /** 0..1 visibility envelope */
  opacityRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}

/**
 * APEX Signature Liquid Chrome Transition Sculpture:
 * Not a primitive sphere — an aerodynamic sculpted architectural metal ribbon
 * rendered with custom GLSL harmonic curvature and analytical finite-difference
 * surface normals. Glides across the macro fender reflection plane between
 * Act 03 (THE SURFACE) and Act 04 (THE PRECISION) as an authentic liquid-metal motif.
 */
export function LiquidChromeBlade({
  progressRef,
  opacityRef,
  reducedMotion,
}: LiquidChromeBladeProps) {
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const uniformsRef = useRef({
    uTime: { value: 0 },
    uFlow: { value: 0 },
  });

  const geometry = useMemo(() => {
    // Sleek sculpted aerodynamic blade/wing airfoil profile curved along a sweeping spine
    const geo = new THREE.PlaneGeometry(3.4, 0.72, 110, 28);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      // Taper ends into razor aerodynamic blade tips and sculpt thick convex chrome cross-section
      const u = x / 1.7; // -1..1
      const v = y / 0.36; // -1..1
      const taper = Math.max(0.06, 1 - Math.pow(Math.abs(u), 2.4));
      const archZ = Math.cos(u * 1.15) * 0.24 + (1 - v * v) * 0.14 * taper;
      const twistY = y * taper + Math.sin(u * 1.7) * 0.16;
      pos.setXYZ(i, x, twistY, archZ);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const material = useMemo(() => {
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#D5DCE4'),
      metalness: 1.0,
      roughness: 0.032,
      clearcoat: 1.0,
      clearcoatRoughness: 0.012,
      envMapIntensity: 2.05,
      reflectivity: 1.0,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });

    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = uniformsRef.current.uTime;
      shader.uniforms.uFlow = uniformsRef.current.uFlow;

      shader.vertexShader = shader.vertexShader.replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform float uFlow;

        vec3 chromeWave(vec3 p, float t, float flow) {
          float ripple = sin(p.x * 2.6 + flow * 4.5 + t * 0.9) * cos(p.y * 4.2 - t * 0.5) * 0.065;
          float crest = sin(p.x * 1.4 - flow * 3.0) * 0.05;
          return vec3(p.x, p.y + crest * 0.45, p.z + ripple + crest);
        }
        `
      );

      shader.vertexShader = shader.vertexShader.replace(
        '#include <beginnormal_vertex>',
        `
        vec3 baseP = position;
        float eps = 0.015;
        vec3 p0 = chromeWave(baseP, uTime, uFlow);
        vec3 px = chromeWave(baseP + vec3(eps, 0.0, 0.0), uTime, uFlow);
        vec3 py = chromeWave(baseP + vec3(0.0, eps, 0.0), uTime, uFlow);
        vec3 objectNormal = normalize(cross(px - p0, py - p0));
        `
      );

      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `vec3 transformed = p0;`
      );
    };

    mat.customProgramCacheKey = () => 'apex-phase02-liquid-blade-v1';
    return mat;
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  const forwardVec = useMemo(() => new THREE.Vector3(), []);
  const rightVec = useMemo(() => new THREE.Vector3(), []);
  const upVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const opacity = opacityRef.current;
    if (!groupRef.current || !meshRef.current) return;

    const visible = opacity > 0.01 && !reducedMotion;
    groupRef.current.visible = visible;
    if (!visible) return;

    const dt = Math.min(delta, 0.05);
    uniformsRef.current.uTime.value += dt;
    const sweep = progressRef.current; // 0..1
    uniformsRef.current.uFlow.value = sweep;

    // Position ribbon cleanly in front of the camera lens as a fluid optical wipe
    camera.getWorldDirection(forwardVec);
    rightVec.setFromMatrixColumn(camera.matrixWorld, 0).normalize();
    upVec.setFromMatrixColumn(camera.matrixWorld, 1).normalize();

    const slideX = THREE.MathUtils.lerp(2.4, -2.4, sweep);
    const slideY = THREE.MathUtils.lerp(0.28, -0.26, sweep);

    groupRef.current.position
      .copy(camera.position)
      .addScaledVector(forwardVec, 1.55)
      .addScaledVector(rightVec, slideX)
      .addScaledVector(upVec, slideY);
    groupRef.current.quaternion.copy(camera.quaternion);

    meshRef.current.rotation.z = THREE.MathUtils.lerp(-0.24, 0.14, sweep);
    meshRef.current.rotation.x = THREE.MathUtils.lerp(0.22, -0.18, sweep);

    material.opacity = opacity * 0.92;
  });

  return (
    <group ref={groupRef} visible={false}>
      <mesh ref={meshRef} geometry={geometry} material={material} renderOrder={20} />
    </group>
  );
}
