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
export const TULIP_CUE_DELAY_SEC = 4.6;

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

export interface MemorySlide {
  id: string;
  type: 'image' | 'video';
  src: string;
  label: string;
  message: string;
  objectPosition?: string;
}

export const MEMORIES: MemorySlide[] = [
  {
    id: 'fairy-red',
    type: 'image',
    src: '/memories/01-fairy-red.jpg',
    label: '01 / 08 · FAIRY LIGHTS',
    message: 'All those fairy lights behind you, and somehow you still outshone every single one of them.',
    objectPosition: 'center 18%',
  },
  {
    id: 'fairy-black',
    type: 'image',
    src: '/memories/02-fairy-black.jpg',
    label: '02 / 08 · THE SIGNATURE POUT',
    message: 'Ten out of ten outfit, one hundred out of ten dramatic pout. Never stop doing this face.',
    objectPosition: 'center 20%',
  },
  {
    id: 'mirror-fit',
    type: 'video',
    src: '/memories/03-mirror-fit.mp4',
    label: '03 / 08 · MAIN CHARACTER',
    message: 'Just a quick mirror check to confirm what I already knew—you make effortless look unfair.',
    objectPosition: 'center 22%',
  },
  {
    id: 'sunlit-smile',
    type: 'image',
    src: '/memories/04-sunlit-smile.jpg',
    label: '04 / 08 · GOLDEN HOUR',
    message: 'Honestly, this smile right here is my favorite view in the entire world.',
    objectPosition: 'center 22%',
  },
  {
    id: 'red-tee-reel',
    type: 'video',
    src: '/memories/05-red-tee-reel.mp4',
    label: '05 / 08 · CHAOS & CHARM',
    message: 'Zero effort, maximum cuteness. Even your most random camera-roll clips turn into my favorites.',
    objectPosition: 'center 24%',
  },
  {
    id: 'cozy-pout',
    type: 'image',
    src: '/memories/06-cozy-pout.jpg',
    label: '06 / 08 · COZY MODE',
    message: 'Even your slightly grumpy face is somehow the cutest thing saved on my phone.',
    objectPosition: 'center 24%',
  },
  {
    id: 'tiny-smile',
    type: 'video',
    src: '/memories/07-tiny-smile.mp4',
    label: '07 / 08 · THAT LITTLE SMILE',
    message: 'Wait for the exact second you break character and smile—gets me every single time.',
    objectPosition: 'center 24%',
  },
  {
    id: 'dreamy-laugh',
    type: 'video',
    src: '/memories/08-dreamy-laugh.mp4',
    label: '08 / 08 · ALWAYS YOU',
    message: 'Here is to another year of your laugh, your chaotic clips, and everything that makes you, you.',
    objectPosition: 'center 25%',
  },
];

export const MEMORY_FINALE = {
  eyebrow: '09 / 09 · ALWAYS YOURS',
  headline: `HAPPY BIRTHDAY, ${RECIPIENT_NAME}`,
  note: 'Thank you for being my favorite person, my favorite distraction, and the easiest part of every day. Apun ki KIKHODI',
};
