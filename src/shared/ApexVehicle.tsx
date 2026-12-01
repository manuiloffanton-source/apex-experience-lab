import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { VEHICLE_MATERIALS } from '../core/palette';
import { assetUrl } from '../core/assets';

export interface ApexVehicleProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Scales environment reflections across all metallic materials (useful for light reveal) */
  envIntensity?: number;
  /** Headlight optical glow intensity (0..2.5) */
  headlightIntensity?: number;
  /** Taillight optical glow intensity (0..1.5) */
  taillightIntensity?: number;
  /** Optional subtle wheel rotation speed in rad/s */
  wheelSpeed?: number;
  /** Body paint roughness override for lookdev studies */
  bodyRoughness?: number;
  /** Ground contact shadow opacity */
  aoOpacity?: number;
  /** Visible toggle */
  visible?: boolean;
  /** Callback when cloned scene is ready */
  onReady?: (group: THREE.Group) => void;
}

const MODEL_PATH = assetUrl('models/porsche-911.glb');
const DRACO_PATH = assetUrl('draco/');
const TARGET_VEHICLE_LENGTH = 4.42;

export function preloadApexVehicle() {
  useGLTF.preload(MODEL_PATH, DRACO_PATH);
}

interface ManagedMaterialRecord {
  material: THREE.Material;
  baseEnvIntensity: number;
  role: 'body' | 'chrome' | 'glass' | 'headlight' | 'taillight' | 'detail';
}

export function ApexVehicle({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  envIntensity = 1,
  headlightIntensity = 1.4,
  taillightIntensity = 0.75,
  wheelSpeed = 0,
  bodyRoughness = VEHICLE_MATERIALS.body.roughness,
  aoOpacity = 0.92,
  visible = true,
  onReady,
}: ApexVehicleProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { scene } = useGLTF(MODEL_PATH, DRACO_PATH);

  const {
    clonedScene,
    managedMaterials,
    normalizedScale,
    offsetPos,
    softShadowTex,
    wheelNodes,
  } = useMemo(() => {
    const clone = scene.clone(true);

    // Strip baked Blender studio lights & Sketchfab floor plane so our obsidian studio rig is 100% pure
    const toRemove: THREE.Object3D[] = [];
    clone.traverse((child) => {
      const lower = child.name.toLowerCase();
      if (
        child instanceof THREE.Light ||
        lower === 'plane' ||
        lower.startsWith('hemi')
      ) {
        toRemove.push(child);
      }
    });
    toRemove.forEach((node) => node.parent?.remove(node));

    // Generate seamless radial feathered contact shadow (zero hard rectangular edges)
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 512;
    shadowCanvas.height = 512;
    const sctx = shadowCanvas.getContext('2d');
    if (sctx) {
      const grad = sctx.createRadialGradient(256, 256, 30, 256, 256, 246);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0.96)');
      grad.addColorStop(0.42, 'rgba(0, 0, 0, 0.78)');
      grad.addColorStop(0.72, 'rgba(0, 0, 0, 0.28)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 512, 512);
    }
    const softShadow = new THREE.CanvasTexture(shadowCanvas);
    softShadow.needsUpdate = true;

    const materialCache = new Map<THREE.Material, THREE.Material>();
    const records: ManagedMaterialRecord[] = [];
    const wheels: THREE.Object3D[] = [];

    const upgradeMaterial = (orig: THREE.Material): THREE.Material => {
      if (materialCache.has(orig)) return materialCache.get(orig)!;

      const stdOrig = orig as THREE.MeshStandardMaterial;
      const name = (orig.name || '').toLowerCase();
      let upgraded: THREE.Material;
      let role: ManagedMaterialRecord['role'] = 'detail';
      let baseEnv = 1.0;

      if (name === 'paint') {
        // Primary GT Silver Metallic / Liquid Chrome multi-coat automotive lacquer
        baseEnv = 1.75;
        role = 'body';
        upgraded = new THREE.MeshPhysicalMaterial({
          name: 'APEX_LiquidChromePaint',
          color: new THREE.Color('#CFD6DE'),
          metalness: 0.8,
          roughness: Math.min(bodyRoughness, 0.16),
          clearcoat: 1.0,
          clearcoatRoughness: 0.022,
          envMapIntensity: baseEnv,
          reflectivity: 1.0,
          sheen: 0.14,
          sheenRoughness: 0.35,
          sheenColor: new THREE.Color('#E8EEF4'),
        });
      } else if (name === 'silver' || name === 'coat') {
        // Mirror polished chrome trim, headlight bezels, Fuchs wheel lips & window moldings
        baseEnv = 1.9;
        role = 'chrome';
        upgraded = new THREE.MeshPhysicalMaterial({
          name: `APEX_${orig.name}`,
          color: new THREE.Color('#E5EBF0'),
          metalness: 0.98,
          roughness: name === 'coat' ? 0.04 : 0.12,
          clearcoat: 0.9,
          clearcoatRoughness: 0.02,
          envMapIntensity: baseEnv,
        });
      } else if (name === 'window') {
        // Dark architectural smoked automotive cabin glass
        baseEnv = 1.85;
        role = 'glass';
        upgraded = new THREE.MeshPhysicalMaterial({
          name: 'APEX_SmokedCabinGlass',
          color: new THREE.Color('#090C10'),
          metalness: 0.14,
          roughness: 0.035,
          transparent: true,
          opacity: 0.78,
          ior: 1.52,
          clearcoat: 1.0,
          clearcoatRoughness: 0.015,
          envMapIntensity: baseEnv,
        });
      } else if (name === 'glass') {
        // Crystal-clear optical headlight lens glass so detailed internal reflectors shine through
        baseEnv = 1.8;
        role = 'glass';
        upgraded = new THREE.MeshPhysicalMaterial({
          name: 'APEX_OpticalHeadlightGlass',
          color: new THREE.Color('#DCE4EC'),
          metalness: 0.08,
          roughness: 0.03,
          transparent: true,
          opacity: 0.34,
          ior: 1.54,
          clearcoat: 1.0,
          clearcoatRoughness: 0.015,
          envMapIntensity: baseEnv,
          depthWrite: false,
        });
      } else if (name === 'lights') {
        // Crisp ice-white LED/xenon optical headlamp projectors
        baseEnv = 1.2;
        role = 'headlight';
        upgraded = new THREE.MeshStandardMaterial({
          name: 'APEX_HeadlightOptics',
          color: new THREE.Color('#F3F5F7'),
          emissive: new THREE.Color('#EBF2F9'),
          emissiveIntensity: headlightIntensity,
          roughness: 0.08,
          metalness: 0.15,
          toneMapped: false,
        });
      } else if (name === 'rubber') {
        // Preserve authentic 491KB tire tread & Michelin sidewall normalMap + roughnessMap
        baseEnv = 0.52;
        role = 'detail';
        upgraded = new THREE.MeshStandardMaterial({
          name: 'APEX_SatinTireRubber',
          color: new THREE.Color('#161A20'),
          normalMap: stdOrig.normalMap ?? null,
          normalScale: new THREE.Vector2(1.15, 1.15),
          roughnessMap: stdOrig.roughnessMap ?? null,
          roughness: 0.86,
          metalness: 0.04,
          envMapIntensity: baseEnv,
        });
      } else if (name === 'tex_shiny') {
        // Preserve authentic 507KB textured optics, taillights, gauges & badging
        baseEnv = 1.35;
        role = 'taillight';
        upgraded = new THREE.MeshPhysicalMaterial({
          name: 'APEX_OpticsDetail',
          map: stdOrig.map ?? null,
          emissiveMap: stdOrig.emissiveMap ?? null,
          emissive: new THREE.Color('#FF5A4E'),
          emissiveIntensity: taillightIntensity,
          metalness: 0.35,
          roughness: 0.16,
          clearcoat: 1.0,
          clearcoatRoughness: 0.04,
          envMapIntensity: baseEnv,
        });
      } else if (name === 'logo' || name === 'license') {
        // Preserve authentic Porsche crest & embossed license plate normal/albedo maps
        baseEnv = 1.25;
        role = 'detail';
        upgraded = new THREE.MeshPhysicalMaterial({
          name: `APEX_${orig.name}`,
          map: stdOrig.map ?? null,
          normalMap: stdOrig.normalMap ?? null,
          metalness: name === 'logo' ? 0.85 : 0.42,
          roughness: name === 'logo' ? 0.22 : 0.24,
          clearcoat: 0.85,
          clearcoatRoughness: 0.06,
          envMapIntensity: baseEnv,
        });
      } else if (name === 'full_black' || name === 'plastic') {
        // Deep architectural matte obsidian trim, grilles, spoilers & rubber seals
        baseEnv = 0.65;
        role = 'detail';
        upgraded = new THREE.MeshPhysicalMaterial({
          name: `APEX_${orig.name}`,
          color: new THREE.Color(name === 'full_black' ? '#0C0E12' : '#181C22'),
          metalness: 0.22,
          roughness: name === 'full_black' ? 0.44 : 0.48,
          clearcoat: 0.25,
          clearcoatRoughness: 0.25,
          envMapIntensity: baseEnv,
        });
      } else {
        // Preserve any secondary metallic/trim slots cleanly
        baseEnv = 1.1;
        role = 'detail';
        const clonedMat = orig.clone();
        if (clonedMat instanceof THREE.MeshStandardMaterial) {
          clonedMat.envMapIntensity = baseEnv;
          clonedMat.roughness = Math.min(clonedMat.roughness, 0.38);
        }
        upgraded = clonedMat;
      }

      materialCache.set(orig, upgraded);
      records.push({ material: upgraded, baseEnvIntensity: baseEnv, role });
      return upgraded;
    };

    clone.traverse((child) => {
      if (child.name === 'Cylinder.000' || child.name === 'Cylinder.001') {
        wheels.push(child);
      }

      if (!(child instanceof THREE.Mesh)) return;

      child.castShadow = true;
      child.receiveShadow = true;

      if (Array.isArray(child.material)) {
        child.material = child.material.map(upgradeMaterial);
      } else if (child.material) {
        child.material = upgradeMaterial(child.material);
      }
    });

    // Normalize scale to true automotive proportions (4.42m length), center X/Z, flush tires on y=0
    clone.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxHoriz = Math.max(size.x, size.z, 0.001);
    const normScale = TARGET_VEHICLE_LENGTH / maxHoriz;

    const offset: [number, number, number] = [
      -center.x * normScale,
      -box.min.y * normScale,
      -center.z * normScale,
    ];

    return {
      clonedScene: clone,
      managedMaterials: records,
      normalizedScale: normScale,
      offsetPos: offset,
      softShadowTex: softShadow,
      wheelNodes: wheels,
    };
  }, [scene]);

  // Dynamic lighting/reveal prop updates without reconstructing geometry
  useEffect(() => {
    for (const rec of managedMaterials) {
      const mat = rec.material as THREE.MeshPhysicalMaterial;
      if ('envMapIntensity' in mat) {
        mat.envMapIntensity = rec.baseEnvIntensity * envIntensity;
      }
      if (rec.role === 'body') {
        mat.roughness = Math.min(bodyRoughness, 0.13);
      }
      if (rec.role === 'headlight') {
        mat.emissiveIntensity = headlightIntensity;
      }
      if (rec.role === 'taillight') {
        mat.emissiveIntensity = taillightIntensity;
      }
    }
  }, [managedMaterials, envIntensity, headlightIntensity, taillightIntensity, bodyRoughness]);

  // Dispose cloned custom materials & shadow texture cleanly on route change
  useEffect(() => {
    if (groupRef.current && onReady) {
      onReady(groupRef.current);
    }
    return () => {
      managedMaterials.forEach((r) => r.material.dispose());
      softShadowTex.dispose();
    };
  }, [managedMaterials, softShadowTex, onReady]);

  useFrame((_, delta) => {
    if (!wheelSpeed || wheelNodes.length === 0) return;
    const step = delta * wheelSpeed;
    for (let i = 0; i < wheelNodes.length; i++) {
      wheelNodes[i].rotation.x += step;
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={rotation}
      scale={scale}
      visible={visible}
    >
      <primitive
        object={clonedScene}
        position={offsetPos}
        scale={normalizedScale}
      />
      {/* Seamless feathered radial ground contact shadow */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.004, 0]}
        renderOrder={1}
      >
        <planeGeometry args={[3.2, 5.8]} />
        <meshBasicMaterial
          map={softShadowTex}
          transparent
          opacity={aoOpacity}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
