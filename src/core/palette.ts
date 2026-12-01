export const PALETTE = {
  obsidian: '#090B0E',
  obsidianDeep: '#050608',
  graphite: '#20262D',
  titanium: '#687680',
  chrome: '#C4CBD2',
  iceWhite: '#F3F5F7',
} as const;

export const VEHICLE_MATERIALS = {
  /** Primary Liquid Chrome / Argento Titanium multi-coat automotive lacquer */
  body: {
    color: '#B9C1C9',
    metalness: 0.92,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.035,
    envMapIntensity: 1.55,
    reflectivity: 1.0,
  },
  /** Forged machined titanium rims */
  rims: {
    color: '#A7B0B9',
    metalness: 0.96,
    roughness: 0.16,
    clearcoat: 0.45,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.4,
  },
  /** Polished stainless chrome accents & exhausts */
  chrome: {
    color: '#E6EBEF',
    metalness: 1.0,
    roughness: 0.04,
    clearcoat: 0.8,
    clearcoatRoughness: 0.02,
    envMapIntensity: 1.85,
  },
  /** Dark smoked architectural cabin glass */
  glass: {
    color: '#0C1015',
    metalness: 0.12,
    roughness: 0.04,
    transmission: 0.45,
    opacity: 0.88,
    transparent: true,
    ior: 1.52,
    envMapIntensity: 1.8,
  },
  /** Satin charcoal rubber tires */
  tire: {
    color: '#111418',
    metalness: 0.05,
    roughness: 0.78,
    envMapIntensity: 0.45,
  },
  /** Anodized dark graphite brake calipers (monochrome consistency, zero garish yellow/red) */
  caliper: {
    color: '#343C45',
    metalness: 0.82,
    roughness: 0.24,
    clearcoat: 0.6,
    envMapIntensity: 1.1,
  },
  /** Brushed steel ventilated brake rotor */
  rotor: {
    color: '#76808A',
    metalness: 0.92,
    roughness: 0.34,
    envMapIntensity: 1.0,
  },
  /** Matte carbon-fiber splitter & diffuser trim */
  carbon: {
    color: '#161A20',
    metalness: 0.38,
    roughness: 0.36,
    clearcoat: 0.55,
    clearcoatRoughness: 0.16,
    envMapIntensity: 0.9,
  },
  /** Deep obsidian interior leather & trim */
  interiorDark: {
    color: '#0D1014',
    metalness: 0.06,
    roughness: 0.68,
    envMapIntensity: 0.35,
  },
  /** Subtle titanium interior stitching / trim */
  interiorAccent: {
    color: '#2B323B',
    metalness: 0.2,
    roughness: 0.52,
    envMapIntensity: 0.5,
  },
  /** Crisp ice-white LED DRL signature */
  ledHeadlight: {
    color: '#F3F5F7',
    emissive: '#E4ECF4',
    emissiveIntensity: 1.65,
    roughness: 0.1,
    metalness: 0.1,
  },
  /** Restrained smoked crimson-graphite tail optics */
  tailOptics: {
    color: '#3A1518',
    emissive: '#6E141A',
    emissiveIntensity: 0.75,
    roughness: 0.12,
    metalness: 0.2,
  },
} as const;
