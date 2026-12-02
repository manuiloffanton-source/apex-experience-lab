import { Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { ApexVehicle } from '../../shared/ApexVehicle';
import { ResolvedQuality } from '../../core/quality';
import { ViewportState } from '../../core/useViewport';
import { PhotorealEnvConfig } from './environments';
import { PaintPresetConfig } from './paintCatalog';
import { evaluatePhotorealCamera, PHOTOREAL_SHOTS } from './cameraRig';
import { PhotorealEnvironment } from './PhotorealEnvironment';

export type LabCameraMode = 'scroll' | 'orbit';

interface PhotorealSceneProps {
  env: PhotorealEnvConfig;
  paint: PaintPresetConfig;
  quality: ResolvedQuality;
  viewport: ViewportState;
  cameraMode: LabCameraMode;
  scrollProgressRef: React.MutableRefObject<number>;
  /** Incremented whenever user clicks a preset angle in Free Orbit mode */
  orbitPresetRequest: { shotIndex: number; seq: number } | null;
  onEnvLoadingChange?: (loading: boolean) => void;
}

export function PhotorealScene({
  env,
  paint,
  quality,
  viewport,
  cameraMode,
  scrollProgressRef,
  orbitPresetRequest,
  onEnvLoadingChange,
}: PhotorealSceneProps) {
  const { camera, gl } = useThree();
  const isPortrait = viewport.isMobile || viewport.isPortrait;
  const orbitRef = useRef<OrbitControlsImpl>(null);

  const currentPos = useRef(new THREE.Vector3(0, 0.88, 7.15));
  const currentQuat = useRef(new THREE.Quaternion());
  const desiredPos = useMemo(() => new THREE.Vector3(), []);
  const desiredTarget = useMemo(() => new THREE.Vector3(), []);
  const lookMatrix = useMemo(() => new THREE.Matrix4(), []);
  const targetQuat = useMemo(() => new THREE.Quaternion(), []);
  const upAxis = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const initializedRef = useRef(false);

  // Sync initial / resized camera state cleanly in Scroll mode
  useEffect(() => {
    if (cameraMode !== 'scroll') return;
    const fov = evaluatePhotorealCamera(
      scrollProgressRef.current,
      isPortrait,
      desiredPos,
      desiredTarget
    );
    currentPos.current.copy(desiredPos);
    camera.position.copy(desiredPos);
    lookMatrix.lookAt(desiredPos, desiredTarget, upAxis);
    currentQuat.current.setFromRotationMatrix(lookMatrix);
    camera.quaternion.copy(currentQuat.current);
    const persp = camera as THREE.PerspectiveCamera;
    persp.fov = fov;
    persp.updateProjectionMatrix();
    initializedRef.current = true;
  }, [
    camera,
    cameraMode,
    isPortrait,
    scrollProgressRef,
    desiredPos,
    desiredTarget,
    lookMatrix,
    upAxis,
  ]);

  // Snap OrbitControls cleanly when switching to Free Orbit or clicking one of the 5 preset angles
  useEffect(() => {
    if (cameraMode !== 'orbit') return;
    const shotIdx = orbitPresetRequest?.shotIndex ?? 1;
    const shot = PHOTOREAL_SHOTS[shotIdx] ?? PHOTOREAL_SHOTS[1];
    const spec = isPortrait ? shot.mobile : shot.desktop;

    camera.position.set(...spec.pos);
    const persp = camera as THREE.PerspectiveCamera;
    persp.fov = spec.fov;
    persp.updateProjectionMatrix();

    if (orbitRef.current) {
      orbitRef.current.target.set(...spec.target);
      orbitRef.current.update();
    }
  }, [cameraMode, orbitPresetRequest, isPortrait, camera]);

  useFrame((_, delta) => {
    if (cameraMode !== 'scroll') return;

    const dt = Math.min(delta, 0.05);
    const fov = evaluatePhotorealCamera(
      scrollProgressRef.current,
      isPortrait,
      desiredPos,
      desiredTarget
    );

    const damp = viewport.prefersReducedMotion ? 1 : 1 - Math.exp(-dt * 9.5);

    if (!initializedRef.current) {
      currentPos.current.copy(desiredPos);
      lookMatrix.lookAt(desiredPos, desiredTarget, upAxis);
      currentQuat.current.setFromRotationMatrix(lookMatrix);
      initializedRef.current = true;
    } else {
      currentPos.current.lerp(desiredPos, damp);
      lookMatrix.lookAt(currentPos.current, desiredTarget, upAxis);
      targetQuat.setFromRotationMatrix(lookMatrix);
      currentQuat.current.slerp(targetQuat, damp);
    }

    camera.position.copy(currentPos.current);
    camera.quaternion.copy(currentQuat.current);

    const persp = camera as THREE.PerspectiveCamera;
    if (Math.abs(persp.fov - fov) > 0.03) {
      persp.fov = THREE.MathUtils.lerp(persp.fov, fov, damp);
      persp.updateProjectionMatrix();
    }
  });

  return (
    <>
      {/* Strictly On-Demand Active Environment (clean GPU disposal on env switch) */}
      <PhotorealEnvironment
        env={env}
        quality={quality}
        onLoadingChange={onEnvLoadingChange}
      />

      {/* Stable Physical Porsche 911 Turbo S (992) — never rotated instead of the camera */}
      <Suspense fallback={null}>
        <ApexVehicle
          position={[0, 0, 0]}
          rotation={[0, 0, 0]}
          photorealMode
          paintPreset={paint}
          envIntensity={env.vehicleEnvScale}
          headlightIntensity={env.headlightIntensity}
          taillightIntensity={env.taillightIntensity}
          aoOpacity={env.aoOpacity}
          onReady={() => {
            gl.shadowMap.needsUpdate = true;
          }}
        />
      </Suspense>

      {/* Experimental Free Orbit Camera Mode */}
      {cameraMode === 'orbit' && (
        <OrbitControls
          ref={orbitRef}
          makeDefault
          enableDamping
          dampingFactor={0.07}
          enablePan={false}
          minDistance={2.5}
          maxDistance={13.5}
          minPolarAngle={0.22}
          maxPolarAngle={Math.PI * 0.482}
        />
      )}
    </>
  );
}
