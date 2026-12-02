import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { GroundedSkybox } from 'three/examples/jsm/objects/GroundedSkybox.js';
import { ResolvedQuality } from '../../core/quality';
import { PhotorealEnvConfig } from './environments';

interface PhotorealEnvironmentProps {
  env: PhotorealEnvConfig;
  quality: ResolvedQuality;
  onLoadingChange?: (loading: boolean) => void;
}

/**
 * Seamless 3D Photographic Studio Cyclorama Cove (Environment C — Editorial Studio):
 * Continuous curved studio infinity cove (flat floor curving smoothly into a 360° backdrop wall)
 * with subtle studio wall self-illumination (zero heavy real-time pointLights over the 424k-tri car).
 */
function EditorialCyclorama() {
  const { cycGeometry, cycMaterial } = useMemo(() => {
    const points: THREE.Vector2[] = [];
    points.push(new THREE.Vector2(0.001, 0));
    points.push(new THREE.Vector2(14.0, 0));

    const coveRadius = 6.2;
    const coveSteps = 18;
    for (let i = 1; i <= coveSteps; i++) {
      const a = (i / coveSteps) * (Math.PI / 2);
      const r = 14.0 + Math.sin(a) * coveRadius;
      const y = coveRadius - Math.cos(a) * coveRadius;
      points.push(new THREE.Vector2(r, y));
    }
    points.push(new THREE.Vector2(14.0 + coveRadius, 14.5));

    const geo = new THREE.LatheGeometry(points, 64);
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#CDD2D9'),
      emissive: new THREE.Color('#8E949E'),
      emissiveIntensity: 0.34,
      roughness: 0.94,
      metalness: 0.0,
      envMapIntensity: 0.25,
      side: THREE.DoubleSide,
    });

    return { cycGeometry: geo, cycMaterial: mat };
  }, []);

  useEffect(() => {
    return () => {
      cycGeometry.dispose();
      cycMaterial.dispose();
    };
  }, [cycGeometry, cycMaterial]);

  return (
    <mesh
      geometry={cycGeometry}
      material={cycMaterial}
      position={[0, -0.003, 0]}
      receiveShadow
    />
  );
}

/**
 * On-demand real-world 2K CC0 HDRI loader with deterministic GPU disposal.
 * Uses RGBELoader directly (avoiding eternal global loader caches) so switching between
 * A / B / C / D cleanly disposes the previous HDRI, PMREM cubemap, and GroundedSkybox.
 */
export function PhotorealEnvironment({
  env,
  quality,
  onLoadingChange,
}: PhotorealEnvironmentProps) {
  const { scene, gl } = useThree();
  const [skybox, setSkybox] = useState<THREE.Mesh | null>(null);

  useEffect(() => {
    let cancelled = false;
    let loadedHdr: THREE.DataTexture | null = null;
    let envRT: THREE.WebGLRenderTarget | null = null;
    let builtSkybox: THREE.Mesh | null = null;
    let shadowTimer: number | null = null;

    scene.background = new THREE.Color(env.backgroundColor);
    gl.toneMappingExposure = env.exposure;
    onLoadingChange?.(true);

    const loader = new RGBELoader();
    loader.setDataType(THREE.HalfFloatType);

    loader
      .loadAsync(env.hdrUrl)
      .then((tex) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        loadedHdr = tex;
        tex.mapping = THREE.EquirectangularReflectionMapping;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = false;

        const pmrem = new THREE.PMREMGenerator(gl);
        pmrem.compileEquirectangularShader();
        envRT = pmrem.fromEquirectangular(tex);
        pmrem.dispose();

        scene.environment = envRT.texture;
        scene.environmentIntensity = env.envIntensity;
        scene.environmentRotation.set(0, env.envYaw, 0);

        if (env.mode === 'grounded-hdri') {
          const mesh = new GroundedSkybox(tex, env.skyboxHeight, env.skyboxRadius, 48);
          mesh.position.y = env.skyboxHeight - 0.015;
          mesh.rotation.y = env.envYaw;
          (mesh.material as THREE.MeshBasicMaterial).toneMapped = true;
          builtSkybox = mesh;
          setSkybox(mesh);
        } else {
          // Editorial cyclorama uses PMREM only — dispose source equirectangular immediately!
          tex.dispose();
          loadedHdr = null;
          setSkybox(null);
        }

        // Bake static sun/key shadow map ONCE after environment activates
        gl.shadowMap.autoUpdate = false;
        gl.shadowMap.needsUpdate = true;
        shadowTimer = window.setTimeout(() => {
          gl.shadowMap.needsUpdate = true;
        }, 160);

        onLoadingChange?.(false);
      })
      .catch(() => {
        if (!cancelled) onLoadingChange?.(false);
      });

    return () => {
      cancelled = true;
      if (shadowTimer !== null) window.clearTimeout(shadowTimer);
      setSkybox(null);
      scene.environment = null;
      if (builtSkybox) {
        builtSkybox.geometry.dispose();
        (builtSkybox.material as THREE.Material).dispose();
      }
      envRT?.dispose();
      loadedHdr?.dispose();
    };
  }, [env, scene, gl, onLoadingChange]);

  const shadowMapSize = quality.effectiveTier === 'high' ? 1024 : 512;

  return (
    <group>
      {/* Grounded Photographic 360° World (A / B / D) or Seamless Studio Cyclorama (C) */}
      {skybox && <primitive object={skybox} />}
      {env.mode === 'cyclorama' && <EditorialCyclorama />}

      {/* Matched Real-World Sun / Softbox / Architectural Lamp Static Shadow Caster */}
      <directionalLight
        position={env.keyLight.position}
        color={env.keyLight.color}
        intensity={env.keyLight.intensity}
        castShadow={quality.shadows}
        shadow-mapSize={[shadowMapSize, shadowMapSize]}
        shadow-camera-near={1}
        shadow-camera-far={38}
        shadow-camera-left={-4.8}
        shadow-camera-right={4.8}
        shadow-camera-top={4.8}
        shadow-camera-bottom={-4.8}
        shadow-bias={-0.00022}
        shadow-normalBias={0.02}
        shadow-radius={env.keyLight.shadowRadius}
      />

      {/* Natural Sky-to-Ground Temperature Fill Bounce */}
      <hemisphereLight
        args={[env.fillHemi.skyColor, env.fillHemi.groundColor, env.fillHemi.intensity]}
      />

      {/* Transparent Shadow Catcher Plane — casts real Porsche shadow onto real photographic ground */}
      {env.mode === 'grounded-hdri' && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]} receiveShadow>
          <planeGeometry args={[28, 28]} />
          <shadowMaterial
            transparent
            opacity={env.keyLight.shadowOpacity}
            color={env.keyLight.shadowColor}
          />
        </mesh>
      )}
    </group>
  );
}
