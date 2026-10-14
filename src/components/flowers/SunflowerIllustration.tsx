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
    return { angle, isOdd, length: isOdd ? 145 : 165, width: isOdd ? 28 : 34 };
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
          <stop offset="0%" stopColor="#1c1917" />
          <stop offset="50%" stopColor="#451a03" />
          <stop offset="80%" stopColor={palette.accent} />
          <stop offset="100%" stopColor={palette.secondary} />
        </radialGradient>
        <linearGradient id={gradRayOuter} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="40%" stopColor={palette.primary} />
          <stop offset="100%" stopColor={palette.secondary} />
        </linearGradient>
        <linearGradient id={gradRayInner} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="35%" stopColor={palette.primary} />
          <stop offset="100%" stopColor={palette.secondary} />
        </linearGradient>
        <filter id={filterId} x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor={palette.glow} floodOpacity="0.35" />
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
            stroke={palette.stem}
            strokeWidth="1.2"
            opacity="0.95"
          />
          <path d="M294 515 Q190 540 90 570" fill="none" stroke="#86efac" strokeWidth="2" opacity="0.6" />
          
          <path
            d="M306 550 C380 510 480 540 520 620 C450 650 360 620 304 565 Z"
            fill={palette.leaf}
            stroke={palette.stem}
            strokeWidth="1.2"
            opacity="0.95"
          />
          <path d="M306 555 Q410 580 510 620" fill="none" stroke="#86efac" strokeWidth="2" opacity="0.6" />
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
              stroke={palette.secondary}
              strokeWidth="0.8"
              opacity="0.95"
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
              strokeWidth="1"
              opacity="0.98"
            />
          ))}

          {/* Large Central Fibonacci Disc (Capitulum) */}
          <circle cx="0" cy="0" r="78" fill={`url(#${gradDisc})`} stroke={palette.secondary} strokeWidth="1.5" />

          {/* Seed florets rings */}
          <circle cx="0" cy="0" r="70" fill="none" stroke="#facc15" strokeWidth="2" strokeDasharray="3, 4" opacity="0.8" />
          <circle cx="0" cy="0" r="58" fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="4, 5" opacity="0.85" />
          <circle cx="0" cy="0" r="46" fill="none" stroke="#d97706" strokeWidth="2" strokeDasharray="3, 5" opacity="0.85" />
          <circle cx="0" cy="0" r="34" fill="none" stroke="#fbbf24" strokeWidth="2" strokeDasharray="2, 4" opacity="0.9" />
          <circle cx="0" cy="0" r="20" fill="none" stroke="#b45309" strokeWidth="2" strokeDasharray="3, 3" opacity="0.9" />
          <circle cx="0" cy="0" r="8" fill="#0c0a09" />
        </g>
      </g>
    </svg>
  );
};
