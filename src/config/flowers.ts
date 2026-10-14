/**
 * @file flowers.ts
 * @description Catalog and botanical metadata for the 6 selectable interactive flowers.
 *
 * Each flower features a unique anatomical silhouette, distinct petal structure,
 * and calibrated color palettes for both Dark and Light themes.
 */

import type { FlowerType } from './recipients';

export interface FlowerPalette {
  primary: string;
  secondary: string;
  accent: string;
  glow: string;
  stem: string;
  leaf: string;
  ambientRgb: [number, number, number]; // [r, g, b] 0-1 for WebGL shader lighting
}

export interface FlowerDefinition {
  id: FlowerType;
  name: string;
  scientificName: string;
  symbolism: string;
  accentNote: string;
  palette: {
    dark: FlowerPalette;
    light: FlowerPalette;
  };
}

export const FLOWERS: Record<FlowerType, FlowerDefinition> = {
  rose: {
    id: 'rose',
    name: 'Rose',
    scientificName: 'Rosa damascena',
    symbolism: 'Devotion, passion & enduring beauty',
    accentNote: 'Crimson Velvet & Dewlit Sepals',
    palette: {
      dark: {
        primary: '#be123c',     // Deep ruby rose
        secondary: '#881337',   // Velvet bordeaux
        accent: '#f43f5e',      // Rose highlights
        glow: 'rgba(244, 63, 94, 0.35)',
        stem: '#15803d',
        leaf: '#166534',
        ambientRgb: [0.75, 0.12, 0.28],
      },
      light: {
        primary: '#e11d48',     // Fresh tea rose
        secondary: '#fda4af',   // Blush petal wash
        accent: '#9f1239',      // Structured shadow
        glow: 'rgba(225, 29, 72, 0.15)',
        stem: '#16a34a',
        leaf: '#22c55e',
        ambientRgb: [0.95, 0.45, 0.55],
      },
    },
  },
  lily: {
    id: 'lily',
    name: 'Lily',
    scientificName: 'Lilium candidum',
    symbolism: 'Grace, rebirth & transcendent light',
    accentNote: 'Moonlit Alabaster & Pollen Anthers',
    palette: {
      dark: {
        primary: '#f8fafc',     // Luminescent ivory
        secondary: '#cbd5e1',   // Moonlit slate
        accent: '#e2e8f0',      // Golden anthers
        glow: 'rgba(226, 232, 240, 0.35)',
        stem: '#1e3a1e',
        leaf: '#14532d',
        ambientRgb: [0.85, 0.90, 0.95],
      },
      light: {
        primary: '#ffffff',     // Royal white
        secondary: '#e2e8f0',   // Soft porcelain
        accent: '#ca8a04',      // Ochre pollen
        glow: 'rgba(202, 138, 4, 0.15)',
        stem: '#15803d',
        leaf: '#16a34a',
        ambientRgb: [0.95, 0.96, 0.98],
      },
    },
  },
  sunflower: {
    id: 'sunflower',
    name: 'Sunflower',
    scientificName: 'Helianthus annuus',
    symbolism: 'Vitality, warmth & radiant adoration',
    accentNote: 'Burnished Gold & Fibonacci Core',
    palette: {
      dark: {
        primary: '#eab308',     // Solar amber
        secondary: '#ca8a04',   // Burnished ochre
        accent: '#78350f',      // Deep bronze disc
        glow: 'rgba(234, 179, 8, 0.35)',
        stem: '#2d4a22',
        leaf: '#1e3a1e',
        ambientRgb: [0.92, 0.70, 0.15],
      },
      light: {
        primary: '#facc15',     // Warm daylight yellow
        secondary: '#fef08a',   // Pale golden ray
        accent: '#92400e',      // Warm seed core
        glow: 'rgba(234, 179, 8, 0.20)',
        stem: '#16a34a',
        leaf: '#4ade80',
        ambientRgb: [0.98, 0.85, 0.35],
      },
    },
  },
  tulip: {
    id: 'tulip',
    name: 'Tulip',
    scientificName: 'Tulipa gesneriana',
    symbolism: 'Elegance, renewal & refined affection',
    accentNote: 'Dutch Vermillion & Satin Calyx',
    palette: {
      dark: {
        primary: '#ea580c',     // Vermillion coral
        secondary: '#9a3412',   // Deep rust
        accent: '#fb923c',      // Silk flame highlight
        glow: 'rgba(234, 88, 12, 0.35)',
        stem: '#166534',
        leaf: '#14532d',
        ambientRgb: [0.90, 0.40, 0.15],
      },
      light: {
        primary: '#f97316',     // Vibrant peach coral
        secondary: '#fed7aa',   // Soft apricot
        accent: '#c2410c',      // Crimson contour
        glow: 'rgba(249, 115, 22, 0.18)',
        stem: '#15803d',
        leaf: '#22c55e',
        ambientRgb: [0.98, 0.60, 0.35],
      },
    },
  },
  orchid: {
    id: 'orchid',
    name: 'Orchid',
    scientificName: 'Phalaenopsis amabilis',
    symbolism: 'Rarity, sublime beauty & intricate charm',
    accentNote: 'Imperial Violet & Sculpted Labellum',
    palette: {
      dark: {
        primary: '#a855f7',     // Amethyst purple
        secondary: '#7e22ce',   // Midnight magenta
        accent: '#e879f9',      // Orchid lip glow
        glow: 'rgba(168, 85, 247, 0.40)',
        stem: '#1e293b',
        leaf: '#0f172a',
        ambientRgb: [0.65, 0.33, 0.95],
      },
      light: {
        primary: '#9333ea',     // Fresh phalaenopsis
        secondary: '#f3e8ff',   // Soft lilac mist
        accent: '#c026d3',      // Fuchsia labellum
        glow: 'rgba(147, 51, 234, 0.18)',
        stem: '#334155',
        leaf: '#475569',
        ambientRgb: [0.80, 0.50, 0.95],
      },
    },
  },
  peony: {
    id: 'peony',
    name: 'Peony',
    scientificName: 'Paeonia lactiflora',
    symbolism: 'Opulence, blossoming romance & prosperity',
    accentNote: 'Ruffled Chiffon & Dusky Petals',
    palette: {
      dark: {
        primary: '#ec4899',     // Dusky blossom pink
        secondary: '#9d174d',   // Wine petal core
        accent: '#fbcfe8',      // Frosted fringe
        glow: 'rgba(236, 72, 153, 0.35)',
        stem: '#166534',
        leaf: '#14532d',
        ambientRgb: [0.92, 0.35, 0.65],
      },
      light: {
        primary: '#f472b6',     // Romantic peach pink
        secondary: '#fce7f3',   // Chiffon cream
        accent: '#be185d',      // Velvet petal fold
        glow: 'rgba(244, 114, 182, 0.18)',
        stem: '#15803d',
        leaf: '#22c55e',
        ambientRgb: [0.96, 0.65, 0.78],
      },
    },
  },
};

export const FLOWER_LIST: FlowerDefinition[] = Object.values(FLOWERS);
