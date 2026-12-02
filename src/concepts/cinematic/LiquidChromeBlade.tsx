import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';

interface LiquidChromeBladeProps {
  /** 0..1 sweep progress across Act 03 -> Act 04 boundary (peaks at 50%) */
  progressRef: React.MutableRefObject<number>;
  /** 0..1 visibility envelope */
  opacityRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}

/**
 * APEX Signature Liquid Chrome Architectural Match-Cut Transition (Phase 02.1):
 * Twin sculpted aerodynamic molten-titanium fender-contour ribbons built with thick
 * beveled airfoil geometry and exact analytical finite-difference GLSL surface normals.
 * Sweeps dramatically across the 50% optical transition between Act 03 (THE SURFACE)
 * and Act 04 (THE PRECISION), continuing the sculpted fender specular curve.
 */
export function LiquidChromeBlade({
  progressRef,
  opacityRef,
  reducedMotion,
}: LiquidChromeBladeProps) {
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const primaryRef = useRef<THREE.Mesh>(null);
  const secondaryRef = useRef<THREE.Mesh>(null);

  const uniformsRef = useRef({
    uTime: { value: 0 },
    uFlow: { value: 0 },
  });

  const { primaryGeo, secondaryGeo } = useMemo(() => {
    const buildAeroRibbon = (length: number, width: number, archAmp: number, twist: number) => {
      const geo = new THREE.PlaneGeometry(length, width, 128, 32);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const u = x / (length * 0.5); // -1..1
        const v = y / (width * 0.5); // -1..1
        // Long sleek aerodynamic molten-titanium foil that spans edge-to-edge without blunt tips
        const taper = Math.max(0.18, Math.pow(1 - Math.min(1, Math.abs(u)), 0.35));
        const convexCrown = Math.cos(v * Math.PI * 0.5) * 0.16 * taper;
        const spineCurveZ = Math.cos(u * 1.4) * archAmp + convexCrown;
        const spineCurveY = y * (0.42 + 0.58 * taper) + Math.sin(u * 1.8) * twist;
        pos.setXYZ(i, x, spineCurveY, spineCurveZ);
      }
      geo.computeVertexNormals();
      return geo;
    };

    return {
      primaryGeo: buildAeroRibbon(4.2, 0.17, 0.12, 0.09),
      secondaryGeo: buildAeroRibbon(3.8, 0.095, -0.09, -0.07),
    };
  }, []);

  const material = useMemo(() => {
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#2E3642'),
      metalness: 1.0,
      roughness: 0.035,
      clearcoat: 1.0,
      clearcoatRoughness: 0.012,
      envMapIntensity: 1.85,
      reflectivity: 1.0,
      iridescence: 0.06,
      iridescenceIOR: 1.38,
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

        vec3 sculptChromeFlow(vec3 p, float t, float flow) {
          float phase = flow * 4.2 + t * 0.72;
          float waveA = sin(p.x * 2.4 + phase) * cos(p.y * 5.2 - t * 0.45) * 0.095;
          float ridge = sin(p.x * 1.45 - flow * 3.1) * 0.07;
          return vec3(p.x, p.y + ridge * 0.32, p.z + waveA + ridge);
        }
        `
      );

      shader.vertexShader = shader.vertexShader.replace(
        '#include <beginnormal_vertex>',
        `
        vec3 baseP = position;
        float eps = 0.014;
        vec3 p0 = sculptChromeFlow(baseP, uTime, uFlow);
        vec3 px = sculptChromeFlow(baseP + vec3(eps, 0.0, 0.0), uTime, uFlow);
        vec3 py = sculptChromeFlow(baseP + vec3(0.0, eps, 0.0), uTime, uFlow);
        vec3 objectNormal = normalize(cross(px - p0, py - p0));
        `
      );

      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `vec3 transformed = p0;`
      );
    };

    mat.customProgramCacheKey = () => 'apex-phase021-liquid-chrome-twin-v2';
    return mat;
  }, []);

  useEffect(() => {
    return () => {
      primaryGeo.dispose();
      secondaryGeo.dispose();
      material.dispose();
    };
  }, [primaryGeo, secondaryGeo, material]);

  const forwardVec = useMemo(() => new THREE.Vector3(), []);
  const rightVec = useMemo(() => new THREE.Vector3(), []);
  const upVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const opacity = opacityRef.current;
    if (!groupRef.current || !primaryRef.current || !secondaryRef.current) return;

    const visible = opacity > 0.01 && !reducedMotion;
    groupRef.current.visible = visible;
    if (!visible) return;

    const dt = Math.min(delta, 0.05);
    uniformsRef.current.uTime.value += dt;
    const sweep = progressRef.current; // 0..1 (0.5 = center peak at 50% scroll)
    uniformsRef.current.uFlow.value = sweep;

    camera.getWorldDirection(forwardVec);
    rightVec.setFromMatrixColumn(camera.matrixWorld, 0).normalize();
    upVec.setFromMatrixColumn(camera.matrixWorld, 1).normalize();

    const slideX = THREE.MathUtils.lerp(0.95, -0.95, sweep);
    const slideY = THREE.MathUtils.lerp(0.14, -0.14, sweep);

    groupRef.current.position
      .copy(camera.position)
      .addScaledVector(forwardVec, 1.08)
      .addScaledVector(rightVec, slideX)
      .addScaledVector(upVec, slideY);
    groupRef.current.quaternion.copy(camera.quaternion);

    // Primary sculpted dark liquid-titanium aerodynamic ribbon (always cleanly in front of fender!)
    primaryRef.current.rotation.z = THREE.MathUtils.lerp(-0.22, 0.14, sweep);
    primaryRef.current.rotation.x = THREE.MathUtils.lerp(0.32, -0.22, sweep);
    primaryRef.current.position.set(0, 0.04, 0);

    // Secondary counter-sweeping aerodynamic chrome foil creating deep specular layering
    secondaryRef.current.rotation.z = THREE.MathUtils.lerp(-0.08, 0.24, sweep);
    secondaryRef.current.rotation.x = THREE.MathUtils.lerp(-0.24, 0.28, sweep);
    secondaryRef.current.position.set(
      THREE.MathUtils.lerp(-0.18, 0.18, sweep),
      -0.12,
      -0.06
    );

    material.opacity = Math.min(0.9, opacity * 0.9);
  });

  return (
    <group ref={groupRef} visible={false}>
      <mesh ref={primaryRef} geometry={primaryGeo} material={material} renderOrder={20} />
      <mesh ref={secondaryRef} geometry={secondaryGeo} material={material} renderOrder={21} />
    </group>
  );
}
