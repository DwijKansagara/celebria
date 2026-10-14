export type CarType =
  | 'open_wheel'
  | 'gt_race'
  | 'sports_coupe'
  | 'hypercar'
  | 'classic_roadster';

export interface CarPalette {
  body: string;
  accent: string;
  trim: string;
  wheel: string;
  glass: string;
  light: string;
  glow: string;
}

export interface CarDefinition {
  id: CarType;
  name: string;
  tagline: string;
  description: string;
  palette: {
    dark: CarPalette;
    light: CarPalette;
  };
}

export const CARS: Record<CarType, CarDefinition> = {
  open_wheel: {
    id: 'open_wheel',
    name: 'Open-Wheel Racer',
    tagline: 'Pure aerodynamic performance',
    description: 'Long tapered nosecone, dual front wings, halo cockpit, sculpted sidepods, and wide exposed racing slicks.',
    palette: {
      dark: {
        body: '#e11d48', // Racing crimson
        accent: '#fbbf24', // Amber gold wing tips
        trim: '#18181b', // Carbon fiber
        wheel: '#f43f5e', // Hot magenta / alloy rims
        glass: '#38bdf8', // Visor reflection
        light: '#ffffff',
        glow: 'rgba(225, 29, 72, 0.45)',
      },
      light: {
        body: '#be123c',
        accent: '#d97706',
        trim: '#27272a',
        wheel: '#9f1239',
        glass: '#0284c7',
        light: '#ffffff',
        glow: 'rgba(190, 18, 60, 0.25)',
      },
    },
  },
  gt_race: {
    id: 'gt_race',
    name: 'GT Race Car',
    tagline: 'Endurance motorsport fury',
    description: 'Aggressive front splitter, vented bonnet extractors, flared wheel arches, and sweeping swan-neck rear wing.',
    palette: {
      dark: {
        body: '#0284c7', // Electric sapphire
        accent: '#38bdf8', // Cyan aero strakes
        trim: '#09090b', // Matte dark composite
        wheel: '#e2e8f0', // Silver center-locks
        glass: '#0ea5e9',
        light: '#fef08a', // Endurance yellow headlamps
        glow: 'rgba(2, 132, 199, 0.45)',
      },
      light: {
        body: '#0369a1',
        accent: '#0284c7',
        trim: '#1e293b',
        wheel: '#475569',
        glass: '#0284c7',
        light: '#eab308',
        glow: 'rgba(3, 105, 161, 0.25)',
      },
    },
  },
  sports_coupe: {
    id: 'sports_coupe',
    name: 'Sports Coupe',
    tagline: 'Sleek grand-touring agility',
    description: 'Low flowing silhouette, fastback roofline, projector headlamps, muscular haunches, and dual alloy exhausts.',
    palette: {
      dark: {
        body: '#10b981', // Emerald metallic
        accent: '#34d399', // Mint highlight
        trim: '#18181b', // Gloss obsidian
        wheel: '#d1d5db', // Polished alloy
        glass: '#6ee7b7',
        light: '#ffffff',
        glow: 'rgba(16, 185, 129, 0.45)',
      },
      light: {
        body: '#059669',
        accent: '#10b981',
        trim: '#334155',
        wheel: '#64748b',
        glass: '#059669',
        light: '#ffffff',
        glow: 'rgba(5, 150, 105, 0.25)',
      },
    },
  },
  hypercar: {
    id: 'hypercar',
    name: 'Hypercar',
    tagline: 'Futuristic extreme engineering',
    description: 'Wedge front aero, teardrop glass canopy, flying buttress radiator ducts, and active diffuser strakes.',
    palette: {
      dark: {
        body: '#8b5cf6', // Ultraviolet metallic
        accent: '#c084fc', // Neon purple accents
        trim: '#0f172a', // Dark weave
        wheel: '#f1f5f9', // Star forged rims
        glass: '#a855f7',
        light: '#e0e7ff',
        glow: 'rgba(139, 92, 246, 0.45)',
      },
      light: {
        body: '#7c3aed',
        accent: '#8b5cf6',
        trim: '#1e1b4b',
        wheel: '#6b7280',
        glass: '#6d28d9',
        light: '#ffffff',
        glow: 'rgba(124, 58, 237, 0.25)',
      },
    },
  },
  classic_roadster: {
    id: 'classic_roadster',
    name: 'Classic Roadster',
    tagline: 'Timeless vintage romance',
    description: 'Curved retro front bonnet, twin circular headlamps, chrome vertical slat grille, and rounded open-cockpit rear deck.',
    palette: {
      dark: {
        body: '#ea580c', // Vintage copper burnt amber
        accent: '#fb923c', // Warm sunlit highlight
        trim: '#d4d4d8', // Chrome detailing
        wheel: '#f59e0b', // Wire spoke wheels
        glass: '#fdba74',
        light: '#fef3c7', // Warm vintage glow
        glow: 'rgba(234, 88, 12, 0.45)',
      },
      light: {
        body: '#c2410c',
        accent: '#ea580c',
        trim: '#71717a',
        wheel: '#d97706',
        glass: '#ea580c',
        light: '#ffffff',
        glow: 'rgba(194, 65, 12, 0.25)',
      },
    },
  },
};

export const CAR_LIST: CarDefinition[] = Object.values(CARS);
