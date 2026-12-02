import * as THREE from 'three';

export interface CinematicActMeta {
  index: number;
  code: string;
  title: string;
  headline: string;
  subline?: string;
  start: number;
  end: number;
  jumpTarget: number;
  lens: string;
  specs?: string[];
}

export const CINEMATIC_ACTS: CinematicActMeta[] = [
  {
    index: 0,
    code: 'ACT 01',
    title: 'THE AWAKENING',
    headline: 'BEYOND THE SURFACE.',
    subline: 'THE ART OF AUTOMOTIVE PERFECTION.',
    start: 0.0,
    end: 0.12,
    jumpTarget: 0.0,
    lens: '50MM · STUDIO SILK',
  },
  {
    index: 1,
    code: 'ACT 02',
    title: 'THE PERSPECTIVE',
    headline: 'PRECISION IN EVERY DETAIL.',
    start: 0.12,
    end: 0.3,
    jumpTarget: 0.24,
    lens: '45MM · LOW STANCE',
  },
  {
    index: 2,
    code: 'ACT 03',
    title: 'THE SURFACE',
    headline: 'BEAUTY IS IN THE DETAILS.',
    start: 0.3,
    end: 0.48,
    jumpTarget: 0.4,
    lens: '85MM · MACRO CLEARCOAT',
  },
  {
    index: 3,
    code: 'ACT 04',
    title: 'THE PRECISION',
    headline: 'ENGINEERED TO PERFECTION.',
    start: 0.48,
    end: 0.63,
    jumpTarget: 0.55,
    lens: '65MM · CHASSIS AXIS',
    specs: [
      '20" / 21" FORGED CENTER-LOCK',
      'PCCB 420MM CERAMIC ROTOR',
      'GT SILVER MULTI-COAT 9H',
    ],
  },
  {
    index: 4,
    code: 'ACT 05',
    title: 'THE CHARACTER',
    headline: 'CHARACTER WITHOUT COMPROMISE.',
    start: 0.63,
    end: 0.8,
    jumpTarget: 0.72,
    lens: '50MM · REAR SCULPTURE',
  },
  {
    index: 5,
    code: 'ACT 06',
    title: 'THE ATELIER',
    headline: 'PERFECTION IS A STANDARD.',
    subline: 'APEX — AUTOMOTIVE ATELIER.',
    start: 0.8,
    end: 1.0,
    jumpTarget: 0.99,
    lens: '28MM · ARCHITECTURAL VAULT',
  },
];

export function getActIndexForProgress(p: number): number {
  const clamped = THREE.MathUtils.clamp(p, 0, 1);
  for (let i = CINEMATIC_ACTS.length - 1; i >= 0; i--) {
    if (clamped >= CINEMATIC_ACTS[i].start) return i;
  }
  return 0;
}

interface KeyframeNode {
  t: number;
  pos: [number, number, number];
  target: [number, number, number];
  fov: number;
}

// Desktop (16:9) centripetal camera spline — verified strictly outside Porsche 911 Turbo S hull
const DESKTOP_KEYFRAMES: KeyframeNode[] = [
  { t: 0.0, pos: [0.22, 1.18, 6.08], target: [0.0, 0.36, 0.15], fov: 34 },
  { t: 0.1, pos: [0.68, 1.08, 5.45], target: [0.0, 0.42, 0.22], fov: 33 },
  { t: 0.2, pos: [2.65, 0.96, 4.65], target: [0.05, 0.5, 0.28], fov: 32 },
  { t: 0.28, pos: [3.85, 0.9, 4.15], target: [0.05, 0.52, 0.2], fov: 32 },
  { t: 0.36, pos: [2.02, 0.96, 2.78], target: [0.42, 0.66, 1.48], fov: 26 },
  { t: 0.44, pos: [1.78, 1.24, 1.44], target: [0.06, 0.72, 0.72], fov: 25 },
  { t: 0.52, pos: [2.78, 0.58, 1.34], target: [0.65, 0.42, 1.12], fov: 30 },
  { t: 0.61, pos: [3.48, 0.76, -0.68], target: [0.42, 0.56, -0.78], fov: 31 },
  { t: 0.7, pos: [3.32, 0.94, -3.65], target: [0.0, 0.62, -1.15], fov: 33 },
  { t: 0.78, pos: [1.78, 1.04, -4.58], target: [0.0, 0.66, -1.42], fov: 34 },
  { t: 0.86, pos: [4.75, 1.56, -2.55], target: [0.0, 0.6, -0.25], fov: 37 },
  { t: 0.93, pos: [5.75, 2.04, 2.85], target: [0.0, 0.62, 0.0], fov: 40 },
  { t: 1.0, pos: [4.75, 2.18, 6.75], target: [0.0, 0.56, 0.0], fov: 42 },
];

// Dedicated Mobile Portrait (9:16) vertical direction spline — tailored elevation & margins for 320..430px
const MOBILE_KEYFRAMES: KeyframeNode[] = [
  { t: 0.0, pos: [0.22, 1.42, 8.45], target: [0.0, 0.52, 0.1], fov: 45 },
  { t: 0.1, pos: [0.68, 1.32, 7.75], target: [0.0, 0.52, 0.18], fov: 44 },
  { t: 0.2, pos: [3.25, 1.34, 7.15], target: [0.05, 0.52, 0.22], fov: 44 },
  { t: 0.28, pos: [5.15, 1.52, 6.75], target: [0.05, 0.5, 0.15], fov: 44 },
  { t: 0.36, pos: [2.42, 1.1, 3.35], target: [0.42, 0.64, 1.45], fov: 35 },
  { t: 0.44, pos: [2.12, 1.38, 1.72], target: [0.08, 0.72, 0.72], fov: 34 },
  { t: 0.52, pos: [4.35, 0.82, 1.42], target: [0.55, 0.44, 1.05], fov: 39 },
  { t: 0.61, pos: [5.35, 0.98, -0.72], target: [0.35, 0.56, -0.72], fov: 42 },
  { t: 0.7, pos: [4.75, 1.42, -5.95], target: [0.0, 0.58, -0.95], fov: 44 },
  { t: 0.78, pos: [2.55, 1.48, -7.15], target: [0.0, 0.62, -1.2], fov: 44 },
  { t: 0.86, pos: [6.25, 1.94, -3.75], target: [0.0, 0.6, -0.2], fov: 46 },
  { t: 0.93, pos: [7.15, 2.48, 3.55], target: [0.0, 0.62, 0.0], fov: 47 },
  { t: 1.0, pos: [5.85, 3.1, 9.85], target: [0.0, 0.64, 0.0], fov: 48 },
];

export interface SplineRig {
  posCurve: THREE.CatmullRomCurve3;
  targetCurve: THREE.CatmullRomCurve3;
  keyframes: KeyframeNode[];
}

function buildSplineRig(keyframes: KeyframeNode[]): SplineRig {
  const posCurve = new THREE.CatmullRomCurve3(
    keyframes.map((k) => new THREE.Vector3(...k.pos)),
    false,
    'centripetal',
    0.5
  );
  const targetCurve = new THREE.CatmullRomCurve3(
    keyframes.map((k) => new THREE.Vector3(...k.target)),
    false,
    'centripetal',
    0.5
  );
  return { posCurve, targetCurve, keyframes };
}

export const DESKTOP_SPLINE = buildSplineRig(DESKTOP_KEYFRAMES);
export const MOBILE_SPLINE = buildSplineRig(MOBILE_KEYFRAMES);

/**
 * Maps normalized scroll progress p in [0, 1] to non-uniform spline parameter u
 * so each Act occupies its exact prescribed scroll percentage without pacing drift.
 */
function mapProgressToSplineU(p: number, keyframes: KeyframeNode[]): number {
  const clamped = THREE.MathUtils.clamp(p, 0, 1);
  const segments = keyframes.length - 1;
  for (let i = 0; i < segments; i++) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (clamped <= b.t || i === segments - 1) {
      const span = Math.max(0.0001, b.t - a.t);
      const local = THREE.MathUtils.clamp((clamped - a.t) / span, 0, 1);
      return (i + local) / segments;
    }
  }
  return 1;
}

function sampleFov(p: number, keyframes: KeyframeNode[]): number {
  const clamped = THREE.MathUtils.clamp(p, 0, 1);
  for (let i = 0; i < keyframes.length - 1; i++) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (clamped <= b.t || i === keyframes.length - 2) {
      const span = Math.max(0.0001, b.t - a.t);
      const local = THREE.MathUtils.smoothstep(clamped, a.t, b.t);
      return THREE.MathUtils.lerp(a.fov, b.fov, local);
    }
  }
  return keyframes[keyframes.length - 1].fov;
}

export interface EvaluatedCinematicState {
  cameraPos: THREE.Vector3;
  cameraTarget: THREE.Vector3;
  fov: number;
  /** Spatial APEX backdrop opacity (visible in Act 01, fades cleanly in Act 02) */
  apexBackdropOpacity: number;
  /** Architectural Atelier reveal factor (0 in dark studio -> 1 in monumental Act 06 gallery) */
  atelierReveal: number;
  /** Overhead silk scrim horizontal sweep coordinate */
  scrimX: number;
  /** Overhead silk scrim longitudinal coordinate */
  scrimZ: number;
  /** Overhead silk scrim intensity */
  scrimIntensity: number;
  /** Lateral flank light intensity */
  flankIntensity: number;
  /** Vehicle PBR environment reflection multiplier */
  vehicleEnvIntensity: number;
  /** Front Matrix LED DRL intensity */
  headlightIntensity: number;
  /** Rear 992 Turbo S full-width crimson LED lightbar intensity */
  taillightIntensity: number;
  /** Sculptural Liquid Chrome transition ribbon visibility (peaks between Act 03 & Act 04) */
  liquidBladeProgress: number;
  liquidBladeOpacity: number;
  /** Spot key light coordinates & intensity */
  keyLightPos: [number, number, number];
  keyLightIntensity: number;
}

const _tmpPos = new THREE.Vector3();
const _tmpTarget = new THREE.Vector3();

export function evaluateCinematicState(
  scrollProgress: number,
  isPortrait: boolean,
  introReveal: number, // 0..1 opening light wake (1 = fully awakened)
  outPos: THREE.Vector3 = _tmpPos,
  outTarget: THREE.Vector3 = _tmpTarget
): EvaluatedCinematicState {
  const p = THREE.MathUtils.clamp(scrollProgress, 0, 1);
  const intro = THREE.MathUtils.clamp(introReveal, 0, 1);
  const rig = isPortrait ? MOBILE_SPLINE : DESKTOP_SPLINE;

  const u = mapProgressToSplineU(p, rig.keyframes);
  rig.posCurve.getPoint(u, outPos);
  rig.targetCurve.getPoint(u, outTarget);

  // Subtle opening push-in during Act 01 intro without locking user scroll
  const introDollyOffset = (1 - intro) * (1 - THREE.MathUtils.smoothstep(p, 0, 0.1)) * 0.45;
  outPos.z += introDollyOffset;

  const fov = sampleFov(p, rig.keyframes);

  // Spatial APEX wordmark: blooms smoothly with intro during Act 01, gracefully recedes in Act 02
  const apexFadeOut = 1 - THREE.MathUtils.smoothstep(p, 0.09, 0.19);
  const apexBackdropOpacity = Math.max(0, intro * 0.94 * apexFadeOut);

  // Architectural Atelier progressively reveals from subtle hints in Act 05 to full monumental scale in Act 06
  const atelierHint = THREE.MathUtils.smoothstep(p, 0.64, 0.8) * 0.25;
  const atelierFull = THREE.MathUtils.smoothstep(p, 0.78, 0.96) * 0.75;
  const atelierReveal = THREE.MathUtils.clamp(atelierHint + atelierFull, 0, 1);

  // Dynamic studio silk scrim trajectory tracking the active part of the Porsche
  const introBladeSweep = THREE.MathUtils.lerp(-3.8, 0.15, intro);
  const scrollBladeX =
    Math.sin(p * Math.PI * 2.2) * 1.45 +
    THREE.MathUtils.smoothstep(p, 0.3, 0.48) * 0.85 -
    THREE.MathUtils.smoothstep(p, 0.62, 0.8) * 0.9;
  const scrimX = THREE.MathUtils.lerp(introBladeSweep, scrollBladeX, THREE.MathUtils.smoothstep(p, 0, 0.08) * 0.85 + 0.15 * intro);
  const scrimZ =
    THREE.MathUtils.lerp(0.8, 1.3, THREE.MathUtils.smoothstep(p, 0.25, 0.45)) -
    THREE.MathUtils.smoothstep(p, 0.55, 0.78) * 2.4 +
    THREE.MathUtils.smoothstep(p, 0.82, 1.0) * 1.1;

  // Dramatic contrast drop in Act 05 (rear crimson character), opening into majestic balanced gallery in Act 06
  const rearDramaDip =
    THREE.MathUtils.smoothstep(p, 0.62, 0.72) *
    (1 - THREE.MathUtils.smoothstep(p, 0.79, 0.92));

  const scrimIntensity =
    THREE.MathUtils.lerp(2.2, 4.7, intro) * (1 - rearDramaDip * 0.28) +
    atelierReveal * 0.55;

  const flankIntensity =
    THREE.MathUtils.lerp(0.65, 2.05, intro) +
    THREE.MathUtils.smoothstep(p, 0.46, 0.62) * 0.65 -
    rearDramaDip * 0.35;

  const vehicleEnvIntensity =
    THREE.MathUtils.lerp(0.62, 1.12, intro) +
    THREE.MathUtils.smoothstep(p, 0.3, 0.46) * 0.14 -
    rearDramaDip * 0.12 +
    atelierReveal * 0.14;

  // Front Matrix LEDs wake during Act 01 and stay crisp through Acts 01-06
  const headlightIntensity = THREE.MathUtils.lerp(0.55, 1.85, intro);

  // Rear 992 Turbo S full-width crimson LED lightbar intensifies majestically in Act 05 & Act 06
  const taillightIntensity =
    0.75 +
    THREE.MathUtils.smoothstep(p, 0.6, 0.74) * 1.05 -
    THREE.MathUtils.smoothstep(p, 0.86, 1.0) * 0.25;

  // Sculptural Liquid Chrome ribbon transition bridges Act 03 (The Surface) -> Act 04 (The Precision)
  const bladeWindow =
    THREE.MathUtils.smoothstep(p, 0.435, 0.475) *
    (1 - THREE.MathUtils.smoothstep(p, 0.495, 0.535));
  const liquidBladeProgress = THREE.MathUtils.clamp((p - 0.435) / 0.1, 0, 1);

  const keyLightPos: [number, number, number] = [
    scrimX * 1.1 + 1.2,
    5.4 + atelierReveal * 1.2,
    scrimZ * 1.4 + 1.8,
  ];
  const keyLightIntensity =
    THREE.MathUtils.lerp(28, 62, intro) * (1 - rearDramaDip * 0.24) +
    atelierReveal * 16;

  return {
    cameraPos: outPos,
    cameraTarget: outTarget,
    fov,
    apexBackdropOpacity,
    atelierReveal,
    scrimX,
    scrimZ,
    scrimIntensity,
    flankIntensity,
    vehicleEnvIntensity,
    headlightIntensity,
    taillightIntensity,
    liquidBladeProgress,
    liquidBladeOpacity: bladeWindow,
    keyLightPos,
    keyLightIntensity,
  };
}
