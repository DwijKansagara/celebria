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
  tag: string;
  note: string;
  objectPosition?: string;
}

export const MEMORIES: MemorySlide[] = [
  {
    id: 'fairy-red',
    type: 'image',
    src: '/memories/01-fairy-red.jpg',
    tag: 'fairy light era',
    note: 'pretty unfair how you look this good without even trying',
    objectPosition: 'center 18%',
  },
  {
    id: 'fairy-black',
    type: 'image',
    src: '/memories/02-fairy-black.jpg',
    tag: 'certified pout',
    note: '10/10 outfit, 1000/10 dramatic pout. never stop making this face',
    objectPosition: 'center 20%',
  },
  {
    id: 'mirror-fit',
    type: 'video',
    src: '/memories/03-mirror-fit.mp4',
    tag: 'fit check approved',
    note: 'that little hair fix + shy wave at the end gets me every time',
    objectPosition: 'center 22%',
  },
  {
    id: 'sunlit-smile',
    type: 'image',
    src: '/memories/04-sunlit-smile.jpg',
    tag: 'my fav smile',
    note: 'no filter, no drama—just my actual favorite view',
    objectPosition: 'center 22%',
  },
  {
    id: 'red-tee-reel',
    type: 'video',
    src: '/memories/05-red-tee-reel.mp4',
    tag: 'camera roll gold',
    note: 'your random mirror clips somehow end up being my favorite videos',
    objectPosition: 'center 24%',
  },
  {
    id: 'cozy-pout',
    type: 'image',
    src: '/memories/06-cozy-pout.jpg',
    tag: 'grumpy cute mode',
    note: "even when you're slightly annoyed you're still the cutest person I know",
    objectPosition: 'center 24%',
  },
  {
    id: 'tiny-smile',
    type: 'video',
    src: '/memories/07-tiny-smile.mp4',
    tag: 'wait for it...',
    note: 'the exact second you fail to stay serious and smile >>>',
    objectPosition: 'center 24%',
  },
  {
    id: 'dreamy-laugh',
    type: 'video',
    src: '/memories/08-dreamy-laugh.mp4',
    tag: 'always you',
    note: "here's to another year of your laugh, your chaos, and being mine to annoy",
    objectPosition: 'center 25%',
  },
];

export const MEMORY_FINALE = {
  eyebrow: 'to my favorite human',
  headline: 'HAPPY BIRTHDAY, KAVUU',
  note: 'Thank you for being my favorite person, my favorite distraction, and the easiest part of every single day.',
  signoff: '—  Kikhodii',
};
