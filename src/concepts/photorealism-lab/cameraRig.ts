import * as THREE from 'three';

export interface PhotorealShotMeta {
  index: number;
  code: string;
  label: string;
  shortLabel: string;
  lensLabel: string;
  scrollProgress: number;
  desktop: {
    pos: [number, number, number];
    target: [number, number, number];
    fov: number;
  };
  mobile: {
    pos: [number, number, number];
    target: [number, number, number];
    fov: number;
  };
}

/**
 * Five identical photographic comparison shots across all 4 environments.
 * Uses true automotive eye-levels (0.86m..1.32m) and medium-format telephoto lenses
 * (55mm..95mm => narrow vertical FOV 23°..34°) to completely eliminate scale-model distortion.
 */
export const PHOTOREAL_SHOTS: PhotorealShotMeta[] = [
  {
    index: 0,
    code: '01',
    label: 'Front Campaign',
    shortLabel: 'FRONT',
    lensLabel: '85MM · f/4.0 · EYE-LEVEL',
    scrollProgress: 0.0,
    desktop: {
      pos: [0.0, 0.88, 7.15],
      target: [0.0, 0.56, 0.1],
      fov: 25,
    },
    mobile: {
      pos: [0.0, 1.04, 10.1],
      target: [0.0, 0.54, 0.1],
      fov: 40,
    },
  },
  {
    index: 1,
    code: '02',
    label: 'Front 3/4 Hero',
    shortLabel: '3/4 HERO',
    lensLabel: '80MM · f/4.0 · LOW STANCE',
    scrollProgress: 0.25,
    desktop: {
      pos: [4.65, 1.0, 5.45],
      target: [0.05, 0.58, 0.12],
      fov: 26,
    },
    mobile: {
      pos: [7.65, 1.38, 9.75],
      target: [0.0, 0.54, 0.05],
      fov: 44,
    },
  },
  {
    index: 2,
    code: '03',
    label: 'Macro Optics & Lacquer',
    shortLabel: 'MACRO',
    lensLabel: '95MM · f/5.6 · DETAIL',
    scrollProgress: 0.5,
    desktop: {
      pos: [2.22, 0.98, 2.74],
      target: [0.42, 0.64, 1.42],
      fov: 24,
    },
    mobile: {
      pos: [2.65, 1.06, 3.45],
      target: [0.4, 0.62, 1.38],
      fov: 33,
    },
  },
  {
    index: 3,
    code: '04',
    label: 'Rear 3/4 Character',
    shortLabel: 'REAR 3/4',
    lensLabel: '75MM · f/4.0 · HAUNCHES',
    scrollProgress: 0.75,
    desktop: {
      pos: [4.55, 1.02, -5.25],
      target: [0.0, 0.58, -0.45],
      fov: 27,
    },
    mobile: {
      pos: [7.45, 1.42, -9.35],
      target: [0.0, 0.56, -0.25],
      fov: 44,
    },
  },
  {
    index: 4,
    code: '05',
    label: 'Wide Establishing',
    shortLabel: 'WIDE',
    lensLabel: '55MM · f/5.6 · LOCATION',
    scrollProgress: 1.0,
    desktop: {
      pos: [-6.15, 1.24, 6.25],
      target: [0.0, 0.66, -0.15],
      fov: 32,
    },
    mobile: {
      pos: [-8.75, 1.64, 10.25],
      target: [0.0, 0.6, -0.15],
      fov: 46,
    },
  },
];

interface RigCurves {
  posCurve: THREE.CatmullRomCurve3;
  targetCurve: THREE.CatmullRomCurve3;
  fovs: number[];
}

function buildRig(isPortrait: boolean): RigCurves {
  const nodes = PHOTOREAL_SHOTS.map((s) => (isPortrait ? s.mobile : s.desktop));
  return {
    posCurve: new THREE.CatmullRomCurve3(
      nodes.map((n) => new THREE.Vector3(...n.pos)),
      false,
      'centripetal',
      0.5
    ),
    targetCurve: new THREE.CatmullRomCurve3(
      nodes.map((n) => new THREE.Vector3(...n.target)),
      false,
      'centripetal',
      0.5
    ),
    fovs: nodes.map((n) => n.fov),
  };
}

const DESKTOP_RIG = buildRig(false);
const MOBILE_RIG = buildRig(true);

export function evaluatePhotorealCamera(
  scrollProgress: number,
  isPortrait: boolean,
  outPos: THREE.Vector3,
  outTarget: THREE.Vector3
): number {
  const p = THREE.MathUtils.clamp(scrollProgress, 0, 1);
  const rig = isPortrait ? MOBILE_RIG : DESKTOP_RIG;

  rig.posCurve.getPoint(p, outPos);
  rig.targetCurve.getPoint(p, outTarget);

  const segCount = rig.fovs.length - 1;
  const scaled = p * segCount;
  const idx = Math.min(segCount - 1, Math.floor(scaled));
  const localT = THREE.MathUtils.smoothstep(scaled - idx, 0, 1);
  return THREE.MathUtils.lerp(rig.fovs[idx], rig.fovs[idx + 1], localT);
}

export function getNearestShotIndex(scrollProgress: number): number {
  const p = THREE.MathUtils.clamp(scrollProgress, 0, 1);
  let best = 0;
  let bestDist = Infinity;
  for (const shot of PHOTOREAL_SHOTS) {
    const d = Math.abs(p - shot.scrollProgress);
    if (d < bestDist) {
      bestDist = d;
      best = shot.index;
    }
  }
  return best;
}
