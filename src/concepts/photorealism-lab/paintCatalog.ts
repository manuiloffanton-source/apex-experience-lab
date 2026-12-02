export type PaintPresetId =
  | 'gt-silver'
  | 'gentian-blue'
  | 'racing-green'
  | 'deep-burgundy';

export interface PaintPresetConfig {
  id: PaintPresetId;
  name: string;
  shortName: string;
  porscheCode: string;
  swatchHex: string;
  /** Physical basecoat sRGB hex (calibrated beneath AgX — never toy-saturated) */
  color: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  ior: number;
  specularIntensity: number;
  specularColor: string;
  sheen: number;
  sheenRoughness: number;
  sheenColor: string;
  envMapIntensity: number;
  flakeNormalScale: number;
  clearcoatNormalScale: number;
  notes: string;
}

/**
 * Four individually calibrated physical Porsche multi-coat automotive lacquers.
 * Each preset tunes metalness, micro-flake scatter, basecoat roughness, Fresnel sheen,
 * and urethane clearcoat IOR independently — never a naive baseColor swap.
 */
export const PAINT_PRESETS: Record<PaintPresetId, PaintPresetConfig> = {
  'gt-silver': {
    id: 'gt-silver',
    name: 'GT Silver Metallic',
    shortName: 'GT SILVER',
    porscheCode: 'M7Z',
    swatchHex: '#B6BDC4',
    color: '#B8BFC7',
    metalness: 0.86,
    roughness: 0.21,
    clearcoat: 1.0,
    clearcoatRoughness: 0.032,
    ior: 1.52,
    specularIntensity: 1.0,
    specularColor: '#F3F6FA',
    sheen: 0.08,
    sheenRoughness: 0.36,
    sheenColor: '#DFE6EE',
    envMapIntensity: 1.18,
    flakeNormalScale: 0.026,
    clearcoatNormalScale: 0.011,
    notes: 'High-density fine aluminum flake scatter with crisp liquid-silver specular roll-off.',
  },
  'gentian-blue': {
    id: 'gentian-blue',
    name: 'Gentian Blue Metallic',
    shortName: 'GENTIAN BLUE',
    porscheCode: 'M5D',
    swatchHex: '#18326B',
    color: '#132756',
    metalness: 0.74,
    roughness: 0.22,
    clearcoat: 1.0,
    clearcoatRoughness: 0.026,
    ior: 1.53,
    specularIntensity: 1.0,
    specularColor: '#86AEF4',
    sheen: 0.22,
    sheenRoughness: 0.42,
    sheenColor: '#2D5CC7',
    envMapIntensity: 1.28,
    flakeNormalScale: 0.032,
    clearcoatNormalScale: 0.012,
    notes: 'Deep cobalt basecoat with cool sapphire metallic flop on grazing body creases.',
  },
  'racing-green': {
    id: 'racing-green',
    name: 'Dark Racing Green',
    shortName: 'RACING GREEN',
    porscheCode: '2B4',
    swatchHex: '#112E20',
    color: '#0C2419',
    metalness: 0.36,
    roughness: 0.21,
    clearcoat: 1.0,
    clearcoatRoughness: 0.022,
    ior: 1.54,
    specularIntensity: 1.0,
    specularColor: '#A9CFBB',
    sheen: 0.16,
    sheenRoughness: 0.38,
    sheenColor: '#1E4C38',
    envMapIntensity: 1.32,
    flakeNormalScale: 0.014,
    clearcoatNormalScale: 0.011,
    notes: 'Heritage low-metalness forest enamel depth topped with glass-deep hand-buffed clearcoat.',
  },
  'deep-burgundy': {
    id: 'deep-burgundy',
    name: 'Deep Burgundy Metallic',
    shortName: 'DEEP BURGUNDY',
    porscheCode: 'M3E',
    swatchHex: '#4F1220',
    color: '#3D0D17',
    metalness: 0.68,
    roughness: 0.215,
    clearcoat: 1.0,
    clearcoatRoughness: 0.026,
    ior: 1.53,
    specularIntensity: 1.0,
    specularColor: '#E07C8D',
    sheen: 0.24,
    sheenRoughness: 0.4,
    sheenColor: '#801A2E',
    envMapIntensity: 1.28,
    flakeNormalScale: 0.03,
    clearcoatNormalScale: 0.012,
    notes: 'Rich garnet-cherry metallic pigment shifting from near-obsidian shadow to warm ruby highlight.',
  },
};

export const PAINT_PRESET_LIST: PaintPresetConfig[] = [
  PAINT_PRESETS['gt-silver'],
  PAINT_PRESETS['gentian-blue'],
  PAINT_PRESETS['racing-green'],
  PAINT_PRESETS['deep-burgundy'],
];
