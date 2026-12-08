export const STAGE_W = 800;
export const STAGE_H = 1200;

export const RECIPIENT_NAME = 'KAVYA';

// One-line customization: swap to 'I rem ur fav flower' if preferred
export const FLOWER_NOTE_SUBTITLE = 'I remember your favorite flower.';
export const FLOWER_NOTE_TITLE = `A TULIP FOR ${RECIPIENT_NAME}`;

export const N_CANDLES = 9;
export const HOLD_TARGET_SEC = 1.85;
export const SILHOUETTE_BEAT_SEC = 1.25;
export const WISH_MADE_SEC = 2.9;
export const CELEBRATION_CUE_DELAY_SEC = 4.5;

export const PALETTE = {
  ivory: [245, 237, 217] as const,
  champagne: [236, 200, 140] as const,
  gold: [234, 176, 90] as const,
  navy: [20, 36, 79] as const,
  navyDeep: [13, 25, 56] as const,
};

export const SPARK_COLORS = {
  gold: [255, 206, 120] as const,
  ivory: [255, 245, 224] as const,
  rose: [255, 198, 198] as const,
  blue: [170, 205, 235] as const,
  amber: [255, 150, 60] as const,
  champ: [245, 222, 168] as const,
} as const;

export type SparkColorName = keyof typeof SPARK_COLORS;
export const SPARK_NAMES = Object.keys(SPARK_COLORS) as SparkColorName[];
