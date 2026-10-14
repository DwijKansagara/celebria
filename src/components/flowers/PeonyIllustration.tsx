import React from 'react';
import { FlowerPalette } from '../../config/flowers';

interface FlowerIllustrationProps {
  palette: FlowerPalette;
  isDark: boolean;
  className?: string;
}

export const PeonyIllustration: React.FC<FlowerIllustrationProps> = ({ palette, isDark, className }) => {
  const filterId = `peony-glow-${isDark ? 'dark' : 'light'}`;
  const gradOuter = `peony-out-${isDark ? 'dark' : 'light'}`;
  const gradMid = `peony-mid-${isDark ? 'dark' : 'light'}`;
  const gradInner = `peony-in-${isDark ? 'dark' : 'light'}`;
  const gradLeaf = `peony-leaf-${isDark ? 'dark' : 'light'}`;

  return (
    <svg
      viewBox="0 0 600 700"
      className={className || "w-full h-full"}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Sculptural Botanical Peony"
    >
      <defs>
        <radialGradient id={gradOuter} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor={palette.accent} />
          <stop offset="60%" stopColor={palette.primary} />
          <stop offset="100%" stopColor={palette.secondary} />
        </radialGradient>
        <linearGradient id={gradMid} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fdf2f8" />
          <stop offset="35%" stopColor={palette.accent} />
          <stop offset="75%" stopColor={palette.primary} />
          <stop offset="100%" stopColor={palette.secondary} />
        </linearGradient>
        <radialGradient id={gradInner} cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="35%" stopColor={palette.accent} />
          <stop offset="85%" stopColor={palette.primary} />
          <stop offset="100%" stopColor={palette.secondary} />
        </radialGradient>
        <linearGradient id={gradLeaf} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.leaf} />
          <stop offset="100%" stopColor={palette.stem} />
        </linearGradient>
        <filter id={filterId} x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor={palette.glow} floodOpacity="0.35" />
        </filter>
      </defs>

      <g filter={`url(#${filterId})`}>
        {/* Curving woody stem */}
        <path
          d="M300 420 Q292 530 304 690"
          fill="none"
          stroke={palette.stem}
          strokeWidth="10"
          strokeLinecap="round"
        />

        {/* Deeply lobed compound peony leaves */}
        <g id="peony-leaves">
          <path
            d="M295 490 C220 460 140 480 100 540 C140 540 180 520 220 540 C210 560 170 570 140 590 C200 580 260 550 295 505 Z"
            fill={`url(#${gradLeaf})`}
            stroke={palette.stem}
            strokeWidth="1.2"
            opacity="0.95"
          />
          <path
            d="M305 530 C380 500 460 520 500 580 C460 580 420 560 380 580 C390 600 430 610 460 630 C400 620 340 590 305 545 Z"
            fill={`url(#${gradLeaf})`}
            stroke={palette.stem}
            strokeWidth="1.2"
            opacity="0.95"
          />
        </g>

        {/* Peony Ruffled Globe Silhouette */}
        <g id="peony-globe">
          {/* Tier 1: Large Guard Petals */}
          <path
            d="M170 290 C120 380 200 460 300 450 C400 460 480 380 430 290 C450 380 380 430 300 430 C220 430 150 380 170 290 Z"
            fill={`url(#${gradOuter})`}
            stroke={palette.accent}
            strokeWidth="1"
            strokeOpacity="0.5"
            opacity="0.96"
          />
          <path
            d="M140 250 C120 340 190 410 260 410 C180 380 140 320 140 250 Z"
            fill={`url(#${gradOuter})`}
            stroke={palette.accent}
            strokeWidth="1"
            strokeOpacity="0.5"
            opacity="0.92"
          />
          <path
            d="M460 250 C480 340 410 410 340 410 C420 380 460 320 460 250 Z"
            fill={`url(#${gradOuter})`}
            stroke={palette.accent}
            strokeWidth="1"
            strokeOpacity="0.5"
            opacity="0.92"
          />

          {/* Tier 2: Mid-tier Crinkled Petals */}
          <path
            d="M180 220 C190 160 260 180 290 230 C250 210 210 210 180 220 Z"
            fill={`url(#${gradMid})`}
            stroke={palette.accent}
            strokeWidth="1.2"
            strokeOpacity="0.5"
            opacity="0.95"
          />
          <path
            d="M420 220 C410 160 340 180 310 230 C350 210 390 210 420 220 Z"
            fill={`url(#${gradMid})`}
            stroke={palette.accent}
            strokeWidth="1.2"
            strokeOpacity="0.5"
            opacity="0.95"
          />
          <path
            d="M200 310 C180 370 250 410 320 390 C260 390 220 360 200 310 Z"
            fill={`url(#${gradMid})`}
            stroke={palette.accent}
            strokeWidth="1.2"
            strokeOpacity="0.5"
            opacity="0.96"
          />
          <path
            d="M400 310 C420 370 350 410 280 390 C340 390 380 360 400 310 Z"
            fill={`url(#${gradMid})`}
            stroke={palette.accent}
            strokeWidth="1.2"
            strokeOpacity="0.5"
            opacity="0.96"
          />

          {/* Tier 3: Ruffled Frilled Petal Fringe */}
          <path
            d="M230 250 Q260 220 280 240 Q300 210 320 240 Q340 220 370 250 Q350 290 370 330 Q330 350 300 330 Q270 350 230 330 Q250 290 230 250 Z"
            fill={`url(#${gradInner})`}
            stroke={palette.primary}
            strokeWidth="1.5"
            opacity="0.98"
          />
          <path
            d="M250 260 Q270 240 300 255 Q330 240 350 260 Q340 300 300 310 Q260 300 250 260 Z"
            fill={`url(#${gradOuter})`}
            stroke={palette.accent}
            strokeWidth="1"
            opacity="0.9"
          />

          {/* Golden Staminodes */}
          <circle cx="285" cy="275" r="3.5" fill="#facc15" stroke="#ca8a04" strokeWidth="0.8" />
          <circle cx="315" cy="275" r="3.5" fill="#facc15" stroke="#ca8a04" strokeWidth="0.8" />
          <circle cx="300" cy="285" r="4" fill="#facc15" stroke="#ca8a04" strokeWidth="0.8" />
          <circle cx="270" cy="290" r="3" fill="#facc15" stroke="#ca8a04" strokeWidth="0.8" />
          <circle cx="330" cy="290" r="3" fill="#facc15" stroke="#ca8a04" strokeWidth="0.8" />

          {/* Delicate swirl curves on ruffles */}
          <path
            d="M270 255 Q290 270 310 255"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity={isDark ? "0.6" : "0.8"}
          />
          <path
            d="M260 295 Q300 315 340 295"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity={isDark ? "0.55" : "0.75"}
          />
        </g>
      </g>
    </svg>
  );
};
