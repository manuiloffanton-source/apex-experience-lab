import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { VEHICLE_MATERIALS } from '../core/palette';
import { assetUrl } from '../core/assets';
import {
  createApexShowPlateTexture,
  createClearcoatOrangePeelNormalMap,
  createMetallicFlakeNormalMap,
} from '../core/studioTextures';
import type { PaintPresetConfig } from '../concepts/photorealism-lab/paintCatalog';

export interface ApexVehicleProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Scales environment reflections across all metallic materials (useful for light reveal) */
  envIntensity?: number;
  /** Headlight Matrix LED optical glow intensity (0..2.8) */
  headlightIntensity?: number;
  /** Taillight full-width LED bar intensity (0..2.0) */
  taillightIntensity?: number;
  /** Optional subtle wheel rotation speed in rad/s */
  wheelSpeed?: number;
  /** Body paint roughness override for lookdev studies */
  bodyRoughness?: number;
  /** Ground contact shadow opacity */
  aoOpacity?: number;
  /** Phase 02.2: physically calibrated multi-coat factory paint preset */
  paintPreset?: PaintPresetConfig;
  /** Phase 02.2: enables photographic physical material tuning (PCCB yellow calipers, dielectric glass, tight tire AO) */
  photorealMode?: boolean;
  /** Visible toggle */
  visible?: boolean;
  /** Callback when cloned scene is ready */
  onReady?: (group: THREE.Group) => void;
}

const MODEL_PATH = assetUrl('models/porsche-911-turbo-s.glb');
const DRACO_PATH = assetUrl('draco/');
const TARGET_VEHICLE_LENGTH = 4.535; // True Porsche 911 Turbo S (992) length in meters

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
  headlightIntensity = 1.85,
  taillightIntensity = 1.15,
  wheelSpeed = 0,
  bodyRoughness = 0.175,
  aoOpacity = 0.94,
  paintPreset,
  photorealMode = false,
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
    flakeNormalMap,
    clearcoatNormalMap,
    apexPlateTex,
  } = useMemo(() => {
    const clone = scene.clone(true);
    // In 3D Cars Studio's Turbo S asset, front nose points along +X -> rotate -90deg Y so nose faces +Z
    clone.rotation.y = -Math.PI / 2;

    const flakeNormal = createMetallicFlakeNormalMap(photorealMode ? 68 : 36);
    const orangePeelNormal = photorealMode ? createClearcoatOrangePeelNormalMap(26) : null;
    const plateTex = createApexShowPlateTexture();

    // Multi-zone automotive contact shadow (photorealMode uses tight real-scale 992 Turbo S footprint!)
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 512;
    shadowCanvas.height = 512;
    const sctx = shadowCanvas.getContext('2d');
    if (sctx) {
      sctx.clearRect(0, 0, 512, 512);

      if (photorealMode) {
        // Tight physically proportioned 992 Turbo S underbody AO cavern (2.36m x 4.88m plane)
        sctx.save();
        sctx.translate(256, 256);
        sctx.scale(0.82, 1.0);
        const bodyGrad = sctx.createRadialGradient(0, 0, 28, 0, 0, 224);
        bodyGrad.addColorStop(0.0, 'rgba(0, 0, 0, 0.94)');
        bodyGrad.addColorStop(0.55, 'rgba(0, 0, 0, 0.80)');
        bodyGrad.addColorStop(0.78, 'rgba(0, 0, 0, 0.28)');
        bodyGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
        sctx.fillStyle = bodyGrad;
        sctx.fillRect(-256, -256, 512, 512);
        sctx.restore();

        // Four razor-tight tire contact occlusion footprints matching real 992 wheelbase (2.45m) & track (1.58m/1.60m)
        const tirePatches: [number, number, number, number][] = [
          [94, 124, 34, 48],
          [418, 124, 34, 48],
          [88, 384, 38, 52],
          [424, 384, 38, 52],
        ];
        for (const [tx, ty, rx, ry] of tirePatches) {
          sctx.save();
          sctx.translate(tx, ty);
          sctx.scale(1, ry / rx);
          const tg = sctx.createRadialGradient(0, 0, 4, 0, 0, rx);
          tg.addColorStop(0, 'rgba(0, 0, 0, 0.98)');
          tg.addColorStop(0.5, 'rgba(0, 0, 0, 0.78)');
          tg.addColorStop(1, 'rgba(0, 0, 0, 0)');
          sctx.fillStyle = tg;
          sctx.beginPath();
          sctx.arc(0, 0, rx, 0, Math.PI * 2);
          sctx.fill();
          sctx.restore();
        }
      } else {
        // Legacy Phase 01 / 02 studio shadow footprint (preserved unchanged)
        const bodyGrad = sctx.createRadialGradient(256, 256, 26, 256, 256, 232);
        bodyGrad.addColorStop(0.0, 'rgba(0, 0, 0, 0.92)');
        bodyGrad.addColorStop(0.42, 'rgba(0, 0, 0, 0.72)');
        bodyGrad.addColorStop(0.72, 'rgba(0, 0, 0, 0.22)');
        bodyGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
        sctx.fillStyle = bodyGrad;
        sctx.fillRect(0, 0, 512, 512);

        const tireCenters: [number, number][] = [
          [148, 146],
          [364, 146],
          [144, 368],
          [368, 368],
        ];
        for (const [tx, ty] of tireCenters) {
          const tg = sctx.createRadialGradient(tx, ty, 6, tx, ty, 54);
          tg.addColorStop(0, 'rgba(0, 0, 0, 0.95)');
          tg.addColorStop(0.55, 'rgba(0, 0, 0, 0.55)');
          tg.addColorStop(1, 'rgba(0, 0, 0, 0)');
          sctx.fillStyle = tg;
          sctx.beginPath();
          sctx.arc(tx, ty, 54, 0, Math.PI * 2);
          sctx.fill();
        }
      }
    }
    const softShadow = new THREE.CanvasTexture(shadowCanvas);
    softShadow.needsUpdate = true;

    const materialCache = new Map<string, THREE.Material>();
    const records: ManagedMaterialRecord[] = [];

    const upgradeMaterial = (orig: THREE.Material, ownerMeshName: string): THREE.Material => {
      const lowerMesh = ownerMeshName.toLowerCase();
      const name = (orig.name || '').toLowerCase();
      const isFrontFlashEmitter =
        name === 'lights' &&
        (lowerMesh.includes('flash') || lowerMesh === 'object_47');
      const cacheKey = isFrontFlashEmitter ? `${orig.uuid}:flash` : orig.uuid;

      if (materialCache.has(cacheKey)) return materialCache.get(cacheKey)!;

      const stdOrig = orig as THREE.MeshStandardMaterial;
      let upgraded: THREE.Material;
      let role: ManagedMaterialRecord['role'] = 'detail';
      let baseEnv = 1.05;

      if (name === 'body_main') {
        // Authentic Porsche multi-coat automotive lacquer (supports dynamic paintPreset in Photorealism Lab)
        baseEnv = photorealMode ? (paintPreset?.envMapIntensity ?? 1.2) : 1.55;
        role = 'body';
        upgraded = new THREE.MeshPhysicalMaterial({
          name: 'APEX_PorscheGTSilverChrome',
          color: new THREE.Color(paintPreset?.color ?? '#C8D0D8'),
          metalness: paintPreset?.metalness ?? 0.76,
          roughness: paintPreset?.roughness ?? bodyRoughness,
          clearcoat: paintPreset?.clearcoat ?? 1.0,
          clearcoatRoughness: paintPreset?.clearcoatRoughness ?? 0.022,
          ior: paintPreset?.ior ?? 1.52,
          specularIntensity: paintPreset?.specularIntensity ?? 1.0,
          specularColor: new THREE.Color(paintPreset?.specularColor ?? '#F3F6FA'),
          normalMap: flakeNormal,
          normalScale: new THREE.Vector2(
            paintPreset?.flakeNormalScale ?? 0.015,
            paintPreset?.flakeNormalScale ?? 0.015
          ),
          clearcoatNormalMap: orangePeelNormal,
          clearcoatNormalScale: new THREE.Vector2(
            paintPreset?.clearcoatNormalScale ?? 0.011,
            paintPreset?.clearcoatNormalScale ?? 0.011
          ),
          envMapIntensity: baseEnv,
          reflectivity: 1.0,
          sheen: paintPreset?.sheen ?? 0.16,
          sheenRoughness: paintPreset?.sheenRoughness ?? 0.32,
          sheenColor: new THREE.Color(paintPreset?.sheenColor ?? '#E8EEF5'),
        });
      } else if (
        name === 'rim_chrome' ||
        name === 'pipes_chrom' ||
        name === 'chrom_int' ||
        name === 'mirror'
      ) {
        baseEnv = 1.85;
        role = 'chrome';
        upgraded = new THREE.MeshPhysicalMaterial({
          name: `APEX_${orig.name}`,
          color: new THREE.Color('#E4EBF1'),
          metalness: 0.98,
          roughness: name === 'mirror' ? 0.02 : 0.08,
          clearcoat: 0.9,
          clearcoatRoughness: 0.02,
          envMapIntensity: baseEnv,
        });
      } else if (name === 'rim_black' || name === 'black_metal') {
        baseEnv = 1.15;
        role = 'detail';
        upgraded = new THREE.MeshPhysicalMaterial({
          name: `APEX_${orig.name}`,
          color: new THREE.Color('#14181E'),
          metalness: 0.72,
          roughness: 0.24,
          clearcoat: 0.75,
          clearcoatRoughness: 0.1,
          envMapIntensity: baseEnv,
        });
      } else if (name === 'discs') {
        baseEnv = 1.1;
        role = 'detail';
        upgraded = new THREE.MeshPhysicalMaterial({
          name: 'APEX_PCCBRotor',
          color: new THREE.Color(photorealMode ? '#525861' : '#959EA8'),
          map: stdOrig.map ?? null,
          normalMap: stdOrig.normalMap ?? null,
          roughnessMap: stdOrig.roughnessMap ?? null,
          metalness: photorealMode ? 0.64 : 0.88,
          roughness: photorealMode ? 0.38 : 0.32,
          envMapIntensity: baseEnv,
        });
      } else if (name === 'brakes') {
        baseEnv = photorealMode ? 1.15 : 1.25;
        role = 'detail';
        upgraded = new THREE.MeshPhysicalMaterial({
          name: 'APEX_TurboSCaliper',
          // Authentic Porsche PCCB Speed Yellow caliper in Photorealism Lab; titanium grey in Phase 01/02
          color: new THREE.Color(photorealMode ? '#DCA70E' : '#4B5560'),
          metalness: photorealMode ? 0.24 : 0.78,
          roughness: photorealMode ? 0.2 : 0.22,
          clearcoat: 1.0,
          clearcoatRoughness: 0.04,
          envMapIntensity: baseEnv,
        });
      } else if (name === 'windows') {
        baseEnv = photorealMode ? 2.1 : 1.75;
        role = 'glass';
        upgraded = new THREE.MeshPhysicalMaterial({
          name: 'APEX_PorscheGlass',
          color: new THREE.Color(photorealMode ? '#090F15' : '#0C1117'),
          metalness: photorealMode ? 0.0 : 0.08,
          roughness: 0.02,
          transparent: true,
          opacity: photorealMode ? 0.56 : 0.62,
          ior: 1.52,
          reflectivity: 1.0,
          clearcoat: 1.0,
          clearcoatRoughness: 0.012,
          envMapIntensity: baseEnv,
          depthWrite: false,
        });
      } else if (name === 'windows_dots' || name === 'windows_edge') {
        baseEnv = 0.8;
        role = 'detail';
        const cloned = orig.clone() as THREE.MeshStandardMaterial;
        cloned.envMapIntensity = baseEnv;
        upgraded = cloned;
      } else if (isFrontFlashEmitter) {
        // Front bumper LED DRL light bars & Matrix projector emitters (crisp ice-white, never blown out)
        baseEnv = 1.2;
        role = 'headlight';
        upgraded = new THREE.MeshStandardMaterial({
          name: 'APEX_MatrixLED_DRL',
          color: new THREE.Color('#E8EEF4'),
          emissive: new THREE.Color('#DCE8F6'),
          emissiveIntensity: headlightIntensity,
          roughness: 0.08,
          metalness: 0.1,
        });
      } else if (name === 'lights') {
        // Crystal-clear outer optical glass dome covering front headlights & rear lightbar!
        baseEnv = 1.85;
        role = 'glass';
        upgraded = new THREE.MeshPhysicalMaterial({
          name: 'APEX_OpticalHeadlightCoverGlass',
          color: new THREE.Color('#0E1318'),
          metalness: 0.06,
          roughness: 0.02,
          transparent: true,
          opacity: 0.2,
          ior: 1.54,
          clearcoat: 1.0,
          clearcoatRoughness: 0.012,
          envMapIntensity: baseEnv,
          depthWrite: false,
        });
      } else if (name === 'headlights_pattern') {
        // Subtle inner Matrix LED optical lens pattern with delicate illuminated ring accent
        baseEnv = 1.65;
        role = 'headlight';
        upgraded = new THREE.MeshPhysicalMaterial({
          name: 'APEX_MatrixLensPattern',
          color: new THREE.Color('#222A33'),
          normalMap: stdOrig.normalMap ?? null,
          emissive: new THREE.Color('#C8D9EC'),
          emissiveIntensity: Math.min(headlightIntensity * 0.24, 0.45),
          metalness: 0.15,
          roughness: 0.06,
          transparent: true,
          opacity: 0.32,
          clearcoat: 1.0,
          envMapIntensity: baseEnv,
          depthWrite: false,
        });
      } else if (name === 'red_light_main') {
        // Signature Porsche 992 Turbo S full-width deep ruby crimson 3D LED lightbar (AgX-safe saturation!)
        baseEnv = 1.3;
        role = 'taillight';
        upgraded = new THREE.MeshPhysicalMaterial({
          name: 'APEX_TurboSLightbar',
          color: new THREE.Color('#4A0408'),
          emissive: new THREE.Color('#D80D16'),
          emissiveIntensity: taillightIntensity,
          metalness: 0.12,
          roughness: 0.08,
          clearcoat: 1.0,
          clearcoatRoughness: 0.03,
          envMapIntensity: baseEnv,
        });
      } else if (name === 'reflectors') {
        baseEnv = 1.5;
        role = 'detail';
        upgraded = new THREE.MeshPhysicalMaterial({
          name: 'APEX_OpticalReflector',
          color: new THREE.Color('#B8C2CC'),
          normalMap: stdOrig.normalMap ?? null,
          metalness: 0.94,
          roughness: 0.08,
          clearcoat: 0.8,
          envMapIntensity: baseEnv,
        });
      } else if (name === 'tires') {
        baseEnv = photorealMode ? 0.38 : 0.45;
        role = 'detail';
        upgraded = photorealMode
          ? new THREE.MeshPhysicalMaterial({
              name: 'APEX_MichelinPS4S_Rubber',
              color: new THREE.Color('#1E2125'),
              map: stdOrig.map ?? null,
              normalMap: stdOrig.normalMap ?? null,
              normalScale: new THREE.Vector2(1.25, 1.25),
              roughnessMap: stdOrig.roughnessMap ?? null,
              roughness: 0.8,
              metalness: 0.02,
              sheen: 0.22,
              sheenRoughness: 0.78,
              sheenColor: new THREE.Color('#3B4047'),
              envMapIntensity: baseEnv,
            })
          : new THREE.MeshStandardMaterial({
              name: 'APEX_TireRubber',
              color: new THREE.Color('#171A1F'),
              map: stdOrig.map ?? null,
              normalMap: stdOrig.normalMap ?? null,
              normalScale: new THREE.Vector2(1.15, 1.15),
              roughnessMap: stdOrig.roughnessMap ?? null,
              roughness: 0.85,
              metalness: 0.04,
              envMapIntensity: baseEnv,
            });
      } else if (name === 'invisible_all') {
        baseEnv = 0.08;
        role = 'detail';
        upgraded = new THREE.MeshStandardMaterial({
          name: 'APEX_ChassisBlocker',
          color: new THREE.Color('#050608'),
          roughness: 0.95,
          metalness: 0.0,
          envMapIntensity: baseEnv,
        });
      } else if (name === 'number_plate1') {
        // Bespoke brushed obsidian & titanium APEX show plate (replaces stock 3DC plate)
        baseEnv = 1.25;
        role = 'detail';
        upgraded = new THREE.MeshPhysicalMaterial({
          name: 'APEX_ShowPlate',
          map: plateTex,
          metalness: 0.65,
          roughness: 0.28,
          clearcoat: 0.7,
          clearcoatRoughness: 0.1,
          envMapIntensity: baseEnv,
        });
      } else if (
        name === 'leather_perforated' ||
        name === 'leather_seam' ||
        name === 'leather_int' ||
        name === 'pl_leather_int' ||
        name === 'upholstery' ||
        name === 'belts' ||
        name === 'rug_interior'
      ) {
        // Cold Porsche Slate Anthracite / Obsidian interior leather (preserves original normal/roughness maps)
        baseEnv = 0.45;
        role = 'detail';
        const isStitchOrBelt = name === 'belts' || name === 'leather_seam';
        upgraded = new THREE.MeshStandardMaterial({
          name: `APEX_ColdInterior_${orig.name}`,
          color: new THREE.Color(isStitchOrBelt ? '#282F38' : '#181C22'),
          normalMap: stdOrig.normalMap ?? null,
          normalScale: new THREE.Vector2(1.0, 1.0),
          roughnessMap: stdOrig.roughnessMap ?? null,
          roughness: name === 'rug_interior' ? 0.92 : 0.72,
          metalness: 0.06,
          envMapIntensity: baseEnv,
        });
      } else if (name === 'bl_pl__gl_int_ext') {
        baseEnv = 1.45;
        role = 'detail';
        upgraded = new THREE.MeshPhysicalMaterial({
          name: 'APEX_PianoBlackAero',
          color: new THREE.Color('#0C0F14'),
          metalness: 0.25,
          roughness: 0.08,
          clearcoat: 1.0,
          clearcoatRoughness: 0.03,
          envMapIntensity: baseEnv,
        });
      } else {
        baseEnv = 1.1;
        role = 'detail';
        const cloned = orig.clone();
        if (cloned instanceof THREE.MeshStandardMaterial) {
          cloned.envMapIntensity = baseEnv;
          if (name.includes('headlight') || name.includes('hedlight')) {
            cloned.envMapIntensity = 1.55;
          }
          if (name === 'carbon_int') {
            cloned.roughness = 0.32;
            cloned.metalness = 0.35;
          }
        }
        upgraded = cloned;
      }

      materialCache.set(cacheKey, upgraded);
      records.push({ material: upgraded, baseEnvIntensity: baseEnv, role });
      return upgraded;
    };

    clone.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.castShadow = true;
      child.receiveShadow = true;

      const ownerTag = `${child.parent?.name || ''} ${child.name || ''}`;
      if (Array.isArray(child.material)) {
        child.material = child.material.map((m) => upgradeMaterial(m, ownerTag));
      } else if (child.material) {
        child.material = upgradeMaterial(child.material, ownerTag);
      }
    });

    // Normalize scale to exact Porsche 911 Turbo S length (4.535m), center X/Z, flush tires on y=0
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
      flakeNormalMap: flakeNormal,
      clearcoatNormalMap: orangePeelNormal,
      apexPlateTex: plateTex,
    };
  }, [scene, photorealMode]);

  // Dynamic lighting/reveal & multi-coat paint updates without rebuilding meshes
  useEffect(() => {
    for (const rec of managedMaterials) {
      const mat = rec.material as THREE.MeshPhysicalMaterial;
      if (rec.role === 'body' && paintPreset) {
        rec.baseEnvIntensity = paintPreset.envMapIntensity;
        mat.color.set(paintPreset.color);
        mat.metalness = paintPreset.metalness;
        mat.roughness = paintPreset.roughness;
        mat.clearcoat = paintPreset.clearcoat;
        mat.clearcoatRoughness = paintPreset.clearcoatRoughness;
        mat.ior = paintPreset.ior;
        mat.specularIntensity = paintPreset.specularIntensity;
        mat.specularColor.set(paintPreset.specularColor);
        mat.sheen = paintPreset.sheen;
        mat.sheenRoughness = paintPreset.sheenRoughness;
        mat.sheenColor.set(paintPreset.sheenColor);
        mat.normalScale.set(paintPreset.flakeNormalScale, paintPreset.flakeNormalScale);
        mat.clearcoatNormalScale.set(
          paintPreset.clearcoatNormalScale,
          paintPreset.clearcoatNormalScale
        );
        mat.needsUpdate = true;
      } else if (rec.role === 'body') {
        mat.roughness = bodyRoughness;
      }

      if ('envMapIntensity' in mat) {
        mat.envMapIntensity = rec.baseEnvIntensity * envIntensity;
      }
      if (rec.role === 'headlight') {
        mat.emissiveIntensity =
          mat.name === 'APEX_MatrixLensPattern'
            ? Math.min(headlightIntensity * 0.24, 0.45)
            : headlightIntensity;
      }
      if (rec.role === 'taillight') {
        mat.emissiveIntensity = taillightIntensity;
      }
    }
  }, [
    managedMaterials,
    envIntensity,
    headlightIntensity,
    taillightIntensity,
    bodyRoughness,
    paintPreset,
  ]);

  // Clean GPU resource disposal on route unmount
  useEffect(() => {
    if (groupRef.current && onReady) {
      onReady(groupRef.current);
    }
    return () => {
      managedMaterials.forEach((r) => r.material.dispose());
      softShadowTex.dispose();
      flakeNormalMap.dispose();
      clearcoatNormalMap?.dispose();
      apexPlateTex.dispose();
    };
  }, [
    managedMaterials,
    softShadowTex,
    flakeNormalMap,
    clearcoatNormalMap,
    apexPlateTex,
    onReady,
  ]);

  // Keep hook signature consistent for future wheel-spin choreography
  useFrame(() => {
    void wheelSpeed;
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
      {/* Multi-zone underbody AO & grounded 4-tire contact shadow */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.002, 0]}
        renderOrder={1}
      >
        <planeGeometry args={photorealMode ? [2.36, 4.88] : [3.3, 5.95]} />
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
