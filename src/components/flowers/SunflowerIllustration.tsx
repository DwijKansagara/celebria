import React from 'react';
import { FlowerPalette } from '../../config/flowers';

interface FlowerIllustrationProps {
  palette: FlowerPalette;
  isDark: boolean;
  className?: string;
}

export const SunflowerIllustration: React.FC<FlowerIllustrationProps> = ({ palette, isDark, className }) => {
  const filterId = `sunflower-glow-${isDark ? 'dark' : 'light'}`;
  const gradDisc = `sunflower-disc-${isDark ? 'dark' : 'light'}`;
  const gradRayOuter = `sunflower-ray-out-${isDark ? 'dark' : 'light'}`;
  const gradRayInner = `sunflower-ray-in-${isDark ? 'dark' : 'light'}`;

  // Generate 24 radiant ray petals evenly spaced around 360 degrees
  const rayPetals = Array.from({ length: 24 }).map((_, i) => {
    const angle = (i * 360) / 24;
    const isOdd = i % 2 === 1;
    return { angle, isOdd, length: isOdd ? 135 : 150, width: isOdd ? 26 : 30 };
  });

  return (
    <svg
      viewBox="0 0 600 700"
      className={className || "w-full h-full"}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Sculptural Botanical Sunflower"
    >
      <defs>
        <radialGradient id={gradDisc} cx="48%" cy="48%" r="52%">
          <stop offset="0%" stopColor="#291206" />
          <stop offset="55%" stopColor={palette.accent} />
          <stop offset="85%" stopColor="#92400e" />
          <stop offset="100%" stopColor={palette.secondary} />
        </radialGradient>
        <linearGradient id={gradRayOuter} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={palette.accent} />
          <stop offset="35%" stopColor={palette.primary} />
          <stop offset="100%" stopColor={palette.secondary} />
        </linearGradient>
        <linearGradient id={gradRayInner} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="40%" stopColor={palette.primary} />
          <stop offset="100%" stopColor={palette.secondary} />
        </linearGradient>
        <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="18" floodColor={palette.glow} />
        </filter>
      </defs>

      <g filter={`url(#${filterId})`}>
        {/* Robust, sturdy sunflower stalk */}
        <path
          d="M300 420 Q296 540 302 690"
          fill="none"
          stroke={palette.stem}
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* Broad heart-shaped botanical leaves */}
        <g id="sunflower-leaves">
          <path
            d="M294 510 C210 470 120 500 80 570 C150 610 240 570 296 525 Z"
            fill={palette.leaf}
            opacity="0.92"
          />
          <path d="M294 515 Q190 540 90 570" fill="none" stroke={palette.stem} strokeWidth="3" opacity="0.6" />
          
          <path
            d="M306 550 C380 510 480 540 520 620 C450 650 360 620 304 565 Z"
            fill={palette.leaf}
            opacity="0.92"
          />
          <path d="M306 555 Q410 580 510 620" fill="none" stroke={palette.stem} strokeWidth="3" opacity="0.6" />
        </g>

        {/* Ray Florets Group (Radiating solar petals) */}
        <g id="sunflower-head" transform="translate(300, 310)">
          {/* Back Tier Petals (Odd angles) */}
          {rayPetals.filter(p => p.isOdd).map((petal) => (
            <path
              key={`back-${petal.angle}`}
              d={`M0,0 C-${petal.width / 2},-${petal.length * 0.45} -${petal.width * 0.6},-${petal.length * 0.85} 0,-${petal.length} C${petal.width * 0.6},-${petal.length * 0.85} ${petal.width / 2},-${petal.length * 0.45} 0,0 Z`}
              transform={`rotate(${petal.angle})`}
              fill={`url(#${gradRayOuter})`}
              opacity="0.92"
            />
          ))}

          {/* Front Tier Petals (Even angles) */}
          {rayPetals.filter(p => !p.isOdd).map((petal) => (
            <path
              key={`front-${petal.angle}`}
              d={`M0,0 C-${petal.width / 2},-${petal.length * 0.45} -${petal.width * 0.55},-${petal.length * 0.85} 0,-${petal.length} C${petal.width * 0.55},-${petal.length * 0.85} ${petal.width / 2},-${petal.length * 0.45} 0,0 Z`}
              transform={`rotate(${petal.angle})`}
              fill={`url(#${gradRayInner})`}
              stroke={palette.secondary}
              strokeWidth="0.8"
              opacity="0.98"
            />
          ))}

          {/* Large Central Fibonacci Disc (Capitulum) */}
          <circle cx="0" cy="0" r="76" fill={`url(#${gradDisc})`} />

          {/* Seed florets rings / Fibonacci spiral markings */}
          <circle cx="0" cy="0" r="68" fill="none" stroke={palette.primary} strokeWidth="2" strokeDasharray="3, 4" opacity="0.7" />
          <circle cx="0" cy="0" r="56" fill="none" stroke={palette.accent} strokeWidth="2.5" strokeDasharray="4, 5" opacity="0.8" />
          <circle cx="0" cy="0" r="44" fill="none" stroke={palette.secondary} strokeWidth="2" strokeDasharray="3, 5" opacity="0.8" />
          <circle cx="0" cy="0" r="32" fill="none" stroke={palette.primary} strokeWidth="2" strokeDasharray="2, 4" opacity="0.9" />
          <circle cx="0" cy="0" r="18" fill="none" stroke="#78350f" strokeWidth="2" strokeDasharray="3, 3" opacity="0.9" />
          <circle cx="0" cy="0" r="8" fill="#1c1917" />
        </g>
      </g>
    </svg>
  );
};
