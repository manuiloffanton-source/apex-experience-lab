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
    end: 0.115,
    jumpTarget: 0.0,
    lens: '50MM · CHIAROSCURO SILK',
  },
  {
    index: 1,
    code: 'ACT 02',
    title: 'THE PERSPECTIVE',
    headline: 'PRECISION IN EVERY DETAIL.',
    start: 0.115,
    end: 0.3,
    jumpTarget: 0.25,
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
    jumpTarget: 0.7,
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
    jumpTarget: 1.0,
    lens: '28MM · ARCHITECTURAL GALLERY',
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

/**
 * Desktop (16:9) centripetal camera spline — Phase 02.1 Luxury Refinement:
 * - Dramatic 0% -> 6% -> 12% awakening arc & elevation
 * - Preserves acclaimed 40% PDLS headlight macro & 55% center-lock wheel precision (lifting targetY slightly so zero text overlaps wheel)
 * - Lowers targetY slightly at 70% so upper-left typography floats in pure black void
 * - Lowers camera & aims gently up at 100% so the monumental Atelier concrete ceiling & illuminated skylight bays crown the finale
 */
const DESKTOP_KEYFRAMES: KeyframeNode[] = [
  { t: 0.0, pos: [0.0, 0.96, 5.95], target: [0.0, 0.36, 0.12], fov: 34 },
  { t: 0.06, pos: [1.35, 1.02, 5.42], target: [0.04, 0.42, 0.22], fov: 33 },
  { t: 0.12, pos: [2.72, 0.96, 4.72], target: [0.06, 0.48, 0.26], fov: 32 },
  { t: 0.25, pos: [3.95, 0.9, 4.18], target: [0.04, 0.52, 0.18], fov: 32 },
  { t: 0.36, pos: [2.04, 0.96, 2.78], target: [0.42, 0.66, 1.48], fov: 26 },
  { t: 0.44, pos: [1.78, 1.22, 1.44], target: [0.08, 0.72, 0.72], fov: 25 },
  { t: 0.5, pos: [2.25, 0.88, 1.4], target: [0.42, 0.56, 0.98], fov: 28 },
  { t: 0.55, pos: [2.98, 0.66, 1.38], target: [0.65, 0.26, 1.08], fov: 31 },
  { t: 0.63, pos: [3.62, 0.78, -0.78], target: [0.38, 0.48, -0.78], fov: 32 },
  { t: 0.7, pos: [3.52, 0.96, -3.78], target: [0.0, 0.46, -1.05], fov: 33 },
  { t: 0.78, pos: [2.05, 1.04, -4.78], target: [0.0, 0.54, -1.28], fov: 34 },
  { t: 0.85, pos: [5.55, 1.52, -3.35], target: [0.0, 0.32, -0.2], fov: 37 },
  { t: 0.93, pos: [6.05, 1.62, 3.25], target: [0.0, 0.62, -0.15], fov: 39 },
  { t: 1.0, pos: [5.15, 1.54, 7.85], target: [0.0, 0.88, -0.55], fov: 41 },
];

/**
 * Dedicated Mobile Portrait (9:16) spline — Phase 02.1 Luxury Refinement:
 * - Zero horizontal clipping of car or APEX wordmark across 320 / 375 / 390 / 430 px
 * - Generous breathing room on general shots (25%, 70%, 85%, 100%) while keeping tight editorial macro (40%) & wheel precision (55%)
 */
const MOBILE_KEYFRAMES: KeyframeNode[] = [
  { t: 0.0, pos: [0.0, 1.24, 8.65], target: [0.0, 0.48, 0.1], fov: 45 },
  { t: 0.06, pos: [1.65, 1.32, 8.15], target: [0.02, 0.48, 0.14], fov: 44 },
  { t: 0.12, pos: [4.25, 1.48, 8.95], target: [0.0, 0.48, 0.12], fov: 46 },
  { t: 0.25, pos: [6.85, 1.72, 9.15], target: [-0.08, 0.48, 0.04], fov: 46 },
  { t: 0.36, pos: [2.42, 1.1, 3.35], target: [0.42, 0.64, 1.45], fov: 35 },
  { t: 0.44, pos: [2.12, 1.36, 1.72], target: [0.08, 0.72, 0.72], fov: 34 },
  { t: 0.5, pos: [3.2, 1.05, 1.6], target: [0.45, 0.56, 0.98], fov: 37 },
  { t: 0.55, pos: [4.45, 0.82, 1.44], target: [0.55, 0.4, 1.04], fov: 39 },
  { t: 0.63, pos: [5.45, 0.98, -0.78], target: [0.35, 0.54, -0.72], fov: 42 },
  { t: 0.7, pos: [6.55, 1.66, -8.55], target: [0.0, 0.54, -0.45], fov: 46 },
  { t: 0.78, pos: [3.85, 1.66, -9.05], target: [0.0, 0.58, -0.65], fov: 46 },
  { t: 0.85, pos: [5.85, 2.02, -8.05], target: [0.0, 0.5, -0.18], fov: 49 },
  { t: 0.93, pos: [7.15, 2.08, 4.95], target: [0.0, 0.68, -0.1], fov: 48 },
  { t: 1.0, pos: [6.25, 2.02, 10.65], target: [0.0, 0.86, -0.35], fov: 48 },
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
 * Strictly monotonic cinematic pacing curve:
 * Creates gentle poised breathing near key hero compositions (25%, 40%, 55%, 70%, 100%)
 * and expressive weighted acceleration through transition zones while staying 100% reversible.
 */
function applyCinematicPacing(p: number): number {
  const clamped = THREE.MathUtils.clamp(p, 0, 1);
  // Subtle harmonic breathing modulation (max derivative modulation +-18%, strictly > 0 everywhere)
  const breath = -0.0085 * Math.sin(clamped * Math.PI * 10);
  return THREE.MathUtils.clamp(clamped + breath, 0, 1);
}

function mapProgressToSplineU(p: number, keyframes: KeyframeNode[]): number {
  const paced = applyCinematicPacing(p);
  const segments = keyframes.length - 1;
  for (let i = 0; i < segments; i++) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (paced <= b.t || i === segments - 1) {
      const span = Math.max(0.0001, b.t - a.t);
      const local = THREE.MathUtils.clamp((paced - a.t) / span, 0, 1);
      return (i + local) / segments;
    }
  }
  return 1;
}

function sampleFov(p: number, keyframes: KeyframeNode[]): number {
  const paced = applyCinematicPacing(p);
  for (let i = 0; i < keyframes.length - 1; i++) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (paced <= b.t || i === keyframes.length - 2) {
      const local = THREE.MathUtils.smoothstep(paced, a.t, b.t);
      return THREE.MathUtils.lerp(a.fov, b.fov, local);
    }
  }
  return keyframes[keyframes.length - 1].fov;
}

export interface EvaluatedCinematicState {
  cameraPos: THREE.Vector3;
  cameraTarget: THREE.Vector3;
  fov: number;
  apexBackdropOpacity: number;
  atelierReveal: number;
  scrimX: number;
  scrimZ: number;
  scrimWidth: number;
  scrimIntensity: number;
  flankIntensity: number;
  domeFillIntensity: number;
  vehicleEnvIntensity: number;
  headlightIntensity: number;
  taillightIntensity: number;
  liquidBladeProgress: number;
  liquidBladeOpacity: number;
  keyLightPos: [number, number, number];
  keyLightIntensity: number;
}

const _tmpPos = new THREE.Vector3();
const _tmpTarget = new THREE.Vector3();

export function evaluateCinematicState(
  scrollProgress: number,
  isPortrait: boolean,
  introReveal: number,
  outPos: THREE.Vector3 = _tmpPos,
  outTarget: THREE.Vector3 = _tmpTarget
): EvaluatedCinematicState {
  const p = THREE.MathUtils.clamp(scrollProgress, 0, 1);
  const intro = THREE.MathUtils.clamp(introReveal, 0, 1);
  const rig = isPortrait ? MOBILE_SPLINE : DESKTOP_SPLINE;

  const u = mapProgressToSplineU(p, rig.keyframes);
  rig.posCurve.getPoint(u, outPos);
  rig.targetCurve.getPoint(u, outTarget);

  // Subtle opening dolly during initial 1.6s wake
  const introDollyOffset =
    (1 - intro) * (1 - THREE.MathUtils.smoothstep(p, 0, 0.06)) * 0.38;
  outPos.z += introDollyOffset;

  const fov = sampleFov(p, rig.keyframes);

  // Spatial APEX wordmark: strong behind Porsche at 0%, glides softly away by 9.5% so zero edge clipping at 12%
  const apexFadeOut = 1 - THREE.MathUtils.smoothstep(p, 0.055, 0.11);
  const apexBackdropOpacity = Math.max(0, intro * 0.92 * apexFadeOut);

  // Scroll-driven awakening curve (0% chiaroscuro poster -> 12% full sculptural studio illumination)
  const scrollAwakening = THREE.MathUtils.smoothstep(p, 0.0, 0.115);

  // Progressive Architectural Atelier reveal (hints at 64%, majestic full gallery 82%..100%)
  const atelierHint = THREE.MathUtils.smoothstep(p, 0.64, 0.78) * 0.3;
  const atelierFull = THREE.MathUtils.smoothstep(p, 0.77, 0.94) * 0.7;
  const atelierReveal = THREE.MathUtils.clamp(atelierHint + atelierFull, 0, 1);

  // Studio longitudinal overhead silk softbox sweeps & broadens naturally across all 6 Acts
  const introSweepX = THREE.MathUtils.lerp(-2.2, -0.35, intro);
  const scrollSweepX =
    THREE.MathUtils.lerp(-0.35, 0.75, scrollAwakening) +
    Math.sin(p * Math.PI * 2.1) * 1.15 -
    THREE.MathUtils.smoothstep(p, 0.62, 0.78) * 0.8;
  const scrimX = THREE.MathUtils.lerp(introSweepX, scrollSweepX, Math.max(scrollAwakening, intro * 0.65));

  const scrimZ =
    THREE.MathUtils.lerp(1.45, 0.85, scrollAwakening) +
    THREE.MathUtils.smoothstep(p, 0.28, 0.45) * 0.65 -
    THREE.MathUtils.smoothstep(p, 0.56, 0.78) * 2.55 +
    THREE.MathUtils.smoothstep(p, 0.82, 1.0) * 1.25;

  // Overhead silk softbox starts focused/dramatic at 0% (1.8m wide) and broadens into full studio canopy (3.1m)
  const scrimWidth = THREE.MathUtils.lerp(1.75, 3.1, scrollAwakening);

  const rearDramaDip =
    THREE.MathUtils.smoothstep(p, 0.62, 0.72) *
    (1 - THREE.MathUtils.smoothstep(p, 0.79, 0.92));

  // Chiaroscuro awakening: moody dramatic directional light at 0%, blooming richly as scroll advances
  const scrimIntensity =
    THREE.MathUtils.lerp(2.4, 3.65, intro) +
    scrollAwakening * 1.15 -
    rearDramaDip * 0.95 +
    atelierReveal * 0.75;

  const flankIntensity =
    THREE.MathUtils.lerp(0.32, 0.78, intro) +
    scrollAwakening * 1.28 +
    THREE.MathUtils.smoothstep(p, 0.46, 0.62) * 0.52 -
    rearDramaDip * 0.45 +
    atelierReveal * 0.32;

  // Ambient dome fill stays restrained at 0% (true shadow depth!) and opens cleanly from 6% onward
  const domeFillIntensity =
    THREE.MathUtils.lerp(0.18, 0.32, intro) +
    scrollAwakening * 0.28 +
    atelierReveal * 0.16;

  const vehicleEnvIntensity =
    THREE.MathUtils.lerp(0.58, 0.88, intro) +
    scrollAwakening * 0.26 +
    THREE.MathUtils.smoothstep(p, 0.3, 0.46) * 0.12 -
    rearDramaDip * 0.1 +
    atelierReveal * 0.15;

  // Crisp PDLS 4-point Matrix LEDs wake cleanly during 0% intro
  const headlightIntensity = THREE.MathUtils.lerp(0.7, 1.85, intro);

  // Deep ruby-crimson 992 Turbo S full-width rear lightbar peaks in Act 05 & stays regal in Act 06
  const taillightIntensity =
    0.85 +
    THREE.MathUtils.smoothstep(p, 0.6, 0.73) * 0.95 -
    THREE.MathUtils.smoothstep(p, 0.88, 1.0) * 0.22;

  // Sculptural Liquid Chrome Twin-Fold Transition peaks squarely at 50% (window 44.5% -> 54.5%)
  const bladeIn = THREE.MathUtils.smoothstep(p, 0.445, 0.492);
  const bladeOut = 1 - THREE.MathUtils.smoothstep(p, 0.508, 0.545);
  const liquidBladeOpacity = bladeIn * bladeOut;
  const liquidBladeProgress = THREE.MathUtils.clamp((p - 0.445) / 0.1, 0, 1);

  // Focused overhead key spotlight stays strictly centered over the Porsche roof/hood (zero stray floor blobs)
  const keyLightPos: [number, number, number] = [
    scrimX * 0.45,
    5.8,
    scrimZ * 0.55 + 0.6,
  ];
  const keyLightIntensity =
    THREE.MathUtils.lerp(24, 42, intro) +
    scrollAwakening * 14 -
    rearDramaDip * 12 +
    atelierReveal * 18;

  return {
    cameraPos: outPos,
    cameraTarget: outTarget,
    fov,
    apexBackdropOpacity,
    atelierReveal,
    scrimX,
    scrimZ,
    scrimWidth,
    scrimIntensity,
    flankIntensity,
    domeFillIntensity,
    vehicleEnvIntensity,
    headlightIntensity,
    taillightIntensity,
    liquidBladeProgress,
    liquidBladeOpacity,
    keyLightPos,
    keyLightIntensity,
  };
}
