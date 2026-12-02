import { assetUrl } from '../../core/assets';

export type PhotorealEnvId = 'architectural' | 'horizon' | 'editorial' | 'blue-hour';

export interface PhotorealEnvConfig {
  id: PhotorealEnvId;
  code: 'A' | 'B' | 'C' | 'D';
  name: string;
  shortName: string;
  mobileLabel: string;
  subtitle: string;
  mode: 'grounded-hdri' | 'cyclorama';
  hdrUrl: string;
  /** Y-axis rotation (radians) synchronizing GroundedSkybox & scene.environmentRotation */
  envYaw: number;
  /** Tripod height (m) used for GroundedSkybox projection — 1.65..1.85m gives true 1:1 car scale */
  skyboxHeight: number;
  skyboxRadius: number;
  /** AgX tone-mapping exposure calibrated to each HDRI's EV dynamic range */
  exposure: number;
  backgroundColor: string;
  envIntensity: number;
  vehicleEnvScale: number;
  headlightIntensity: number;
  taillightIntensity: number;
  aoOpacity: number;
  /** Primary shadow-casting directional light aligned to the real sun / softbox / street lamp in the HDRI */
  keyLight: {
    position: [number, number, number];
    color: string;
    intensity: number;
    shadowOpacity: number;
    shadowColor: string;
    shadowRadius: number;
  };
  /** Secondary subtle fill/rim bounce for natural sky-to-ground temperature contrast */
  fillHemi: {
    skyColor: string;
    groundColor: string;
    intensity: number;
  };
  /** Optional subtle specular ground reflection catcher (for damp stone / plaza bounce) */
  groundReflectOpacity?: number;
  license: {
    assetName: string;
    author: string;
    sourceUrl: string;
    licenseName: string;
  };
}

export const PHOTOREAL_ENVIRONMENTS: Record<PhotorealEnvId, PhotorealEnvConfig> = {
  architectural: {
    id: 'architectural',
    code: 'A',
    name: 'Architectural Luxury',
    shortName: 'ARCHITECTURAL',
    mobileLabel: 'ARCH',
    subtitle: 'Natural Daylight · Concrete, Glass & Stone Plaza',
    mode: 'grounded-hdri',
    hdrUrl: assetUrl('hdri/modern_buildings_2_2k.hdr'),
    envYaw: 2.35,
    skyboxHeight: 1.75,
    skyboxRadius: 54,
    exposure: 0.9,
    backgroundColor: '#C4CCD4',
    envIntensity: 0.92,
    vehicleEnvScale: 1.0,
    headlightIntensity: 0.55,
    taillightIntensity: 0.52,
    aoOpacity: 0.72,
    keyLight: {
      position: [11, 14, 9],
      color: '#FFF4E2',
      intensity: 2.65,
      shadowOpacity: 0.48,
      shadowColor: '#141D2B',
      shadowRadius: 3.0,
    },
    fillHemi: {
      skyColor: '#C6DCFA',
      groundColor: '#7B776F',
      intensity: 0.28,
    },
    groundReflectOpacity: 0.14,
    license: {
      assetName: 'Modern Buildings 2 (2K HDRI, 27 EV)',
      author: 'Alexander Scholten (Poly Haven)',
      sourceUrl: 'https://polyhaven.com/a/modern_buildings_2',
      licenseName: 'CC0 1.0 Public Domain',
    },
  },
  horizon: {
    id: 'horizon',
    code: 'B',
    name: 'Beyond the Horizon',
    shortName: 'HORIZON',
    mobileLabel: 'ROAD',
    subtitle: 'Golden Hour · Winding Mountain Pass Road',
    mode: 'grounded-hdri',
    hdrUrl: assetUrl('hdri/camdeboo_road_2k.hdr'),
    envYaw: 1.79,
    skyboxHeight: 1.65,
    skyboxRadius: 62,
    exposure: 0.96,
    backgroundColor: '#6D7E94',
    envIntensity: 0.95,
    vehicleEnvScale: 1.04,
    headlightIntensity: 1.15,
    taillightIntensity: 0.92,
    aoOpacity: 0.78,
    keyLight: {
      position: [14, 5.2, 11],
      color: '#FFD296',
      intensity: 3.1,
      shadowOpacity: 0.56,
      shadowColor: '#181B26',
      shadowRadius: 3.2,
    },
    fillHemi: {
      skyColor: '#7BA4DC',
      groundColor: '#5B4B3B',
      intensity: 0.3,
    },
    license: {
      assetName: 'Camdeboo Road (2K HDRI, 22 EV)',
      author: 'Dario Barresi & Jarod Guest (Poly Haven)',
      sourceUrl: 'https://polyhaven.com/a/camdeboo_road',
      licenseName: 'CC0 1.0 Public Domain',
    },
  },
  editorial: {
    id: 'editorial',
    code: 'C',
    name: 'Editorial Studio',
    shortName: 'STUDIO',
    mobileLabel: 'STUDIO',
    subtitle: 'Seamless Photographic Cyclorama · Porsche Press Lighting',
    mode: 'cyclorama',
    hdrUrl: assetUrl('hdri/monochrome_studio_04_2k.hdr'),
    envYaw: 0.65,
    skyboxHeight: 1.8,
    skyboxRadius: 40,
    exposure: 1.0,
    backgroundColor: '#CFD3D9',
    envIntensity: 1.08,
    vehicleEnvScale: 1.12,
    headlightIntensity: 1.05,
    taillightIntensity: 0.85,
    aoOpacity: 0.8,
    keyLight: {
      position: [4.5, 11.5, 5.5],
      color: '#FCFDFE',
      intensity: 1.85,
      shadowOpacity: 0.36,
      shadowColor: '#1E242E',
      shadowRadius: 5.5,
    },
    fillHemi: {
      skyColor: '#F3F6FA',
      groundColor: '#A8ADB5',
      intensity: 0.44,
    },
    license: {
      assetName: 'Monochrome Studio 04 (2K HDRI, 12 EV)',
      author: 'Grzegorz Wronkowski (Poly Haven)',
      sourceUrl: 'https://polyhaven.com/a/monochrome_studio_04',
      licenseName: 'CC0 1.0 Public Domain',
    },
  },
  'blue-hour': {
    id: 'blue-hour',
    code: 'D',
    name: 'Blue Hour',
    shortName: 'BLUE HOUR',
    mobileLabel: 'DUSK',
    subtitle: 'Twilight Waterfront · Cool Dusk Sky & Warm Architecture',
    mode: 'grounded-hdri',
    hdrUrl: assetUrl('hdri/neuer_zollhof_2k.hdr'),
    envYaw: 2.55,
    skyboxHeight: 1.75,
    skyboxRadius: 56,
    exposure: 0.94,
    backgroundColor: '#243552',
    envIntensity: 0.96,
    vehicleEnvScale: 1.08,
    headlightIntensity: 2.25,
    taillightIntensity: 1.65,
    aoOpacity: 0.84,
    keyLight: {
      position: [-9.5, 8.2, 6.5],
      color: '#FFC07A',
      intensity: 1.75,
      shadowOpacity: 0.5,
      shadowColor: '#0D1424',
      shadowRadius: 4.0,
    },
    fillHemi: {
      skyColor: '#6994D6',
      groundColor: '#3B2D1F',
      intensity: 0.38,
    },
    groundReflectOpacity: 0.22,
    license: {
      assetName: 'Neuer Zollhof (2K HDRI, 16 EV)',
      author: 'Greg Zaal (Poly Haven)',
      sourceUrl: 'https://polyhaven.com/a/neuer_zollhof',
      licenseName: 'CC0 1.0 Public Domain',
    },
  },
};

export const PHOTOREAL_ENV_LIST: PhotorealEnvConfig[] = [
  PHOTOREAL_ENVIRONMENTS.architectural,
  PHOTOREAL_ENVIRONMENTS.horizon,
  PHOTOREAL_ENVIRONMENTS.editorial,
  PHOTOREAL_ENVIRONMENTS['blue-hour'],
];
