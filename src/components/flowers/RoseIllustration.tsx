import React from 'react';
import { FlowerPalette } from '../../config/flowers';

interface FlowerIllustrationProps {
  palette: FlowerPalette;
  isDark: boolean;
  className?: string;
}

export const RoseIllustration: React.FC<FlowerIllustrationProps> = ({ palette, isDark, className }) => {
  const filterId = `rose-glow-${isDark ? 'dark' : 'light'}`;
  const gradBud = `rose-bud-${isDark ? 'dark' : 'light'}`;
  const gradPetal1 = `rose-p1-${isDark ? 'dark' : 'light'}`;
  const gradPetal2 = `rose-p2-${isDark ? 'dark' : 'light'}`;
  const gradLeaf = `rose-leaf-${isDark ? 'dark' : 'light'}`;

  return (
    <svg
      viewBox="0 0 600 700"
      className={className || "w-full h-full"}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Sculptural Botanical Rose"
    >
      <defs>
        <radialGradient id={gradBud} cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor={palette.accent} />
          <stop offset="60%" stopColor={palette.primary} />
          <stop offset="100%" stopColor={palette.secondary} />
        </radialGradient>
        <linearGradient id={gradPetal1} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.accent} stopOpacity="0.95" />
          <stop offset="70%" stopColor={palette.primary} stopOpacity="0.9" />
          <stop offset="100%" stopColor={palette.secondary} stopOpacity="0.98" />
        </linearGradient>
        <linearGradient id={gradPetal2} x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={palette.accent} stopOpacity="0.85" />
          <stop offset="45%" stopColor={palette.primary} stopOpacity="0.92" />
          <stop offset="100%" stopColor={palette.secondary} stopOpacity="0.98" />
        </linearGradient>
        <linearGradient id={gradLeaf} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.leaf} />
          <stop offset="100%" stopColor={palette.stem} />
        </linearGradient>
        <filter id={filterId} x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor={palette.glow} floodOpacity="0.35" />
        </filter>
      </defs>

      <g filter={`url(#${filterId})`}>
        {/* Stem with natural curve and subtle thorns */}
        <path
          d="M300 420 Q290 520 310 650 Q315 670 310 690"
          fill="none"
          stroke={palette.stem}
          strokeWidth="10"
          strokeLinecap="round"
        />
        {/* Thorny spur */}
        <path d="M294 510 Q275 515 270 510 Q285 525 293 528 Z" fill={palette.stem} stroke={palette.leaf} strokeWidth="0.5" />
        <path d="M305 580 Q325 585 330 580 Q315 595 306 598 Z" fill={palette.stem} stroke={palette.leaf} strokeWidth="0.5" />

        {/* Botanical Leaves with realistic serrations */}
        <g id="rose-leaves">
          {/* Left Leaf */}
          <path
            d="M292 480 C240 460 170 480 140 530 C180 550 250 530 292 490 Z"
            fill={`url(#${gradLeaf})`}
            stroke={palette.stem}
            strokeWidth="1.2"
            opacity="0.95"
          />
          <path d="M292 485 Q210 500 145 530" fill="none" stroke="#86efac" strokeWidth="1.5" opacity="0.5" />
          
          {/* Right Leaf */}
          <path
            d="M304 530 C360 510 430 530 460 580 C410 600 350 580 306 540 Z"
            fill={`url(#${gradLeaf})`}
            stroke={palette.stem}
            strokeWidth="1.2"
            opacity="0.95"
          />
          <path d="M304 535 Q380 550 455 580" fill="none" stroke="#86efac" strokeWidth="1.5" opacity="0.5" />
        </g>

        {/* Sepals (Calyx base supporting the blossom) */}
        <g id="rose-sepals">
          <path d="M260 410 Q280 430 300 425 Q270 450 250 470 Q265 440 260 410 Z" fill={palette.leaf} stroke={palette.stem} strokeWidth="1" opacity="0.95" />
          <path d="M340 410 Q320 430 300 425 Q330 450 350 470 Q335 440 340 410 Z" fill={palette.leaf} stroke={palette.stem} strokeWidth="1" opacity="0.95" />
          <path d="M300 420 Q300 455 298 485 Q305 455 300 420 Z" fill={palette.leaf} stroke={palette.stem} strokeWidth="1" opacity="0.95" />
        </g>

        {/* Outer Rose Petals (Tier 1 - Wide flared velvet skirts) */}
        <g id="rose-outer-petals">
          <path
            d="M170 300 C150 370 200 440 280 430 C200 410 180 350 170 300 Z"
            fill={`url(#${gradPetal2})`}
            stroke={palette.accent}
            strokeWidth="1"
            strokeOpacity="0.4"
            opacity="0.92"
          />
          <path
            d="M430 300 C450 370 400 440 320 430 C400 410 420 350 430 300 Z"
            fill={`url(#${gradPetal1})`}
            stroke={palette.accent}
            strokeWidth="1"
            strokeOpacity="0.4"
            opacity="0.92"
          />
          <path
            d="M200 390 C250 450 350 450 400 390 C360 440 240 440 200 390 Z"
            fill={`url(#${gradPetal2})`}
            stroke={palette.accent}
            strokeWidth="1.2"
            strokeOpacity="0.5"
            opacity="0.96"
          />
          <path
            d="M160 250 C140 330 200 410 260 410 C190 380 160 310 160 250 Z"
            fill={`url(#${gradPetal1})`}
            stroke={palette.accent}
            strokeWidth="1"
            strokeOpacity="0.4"
            opacity="0.94"
          />
          <path
            d="M440 250 C460 330 400 410 340 410 C410 380 440 310 440 250 Z"
            fill={`url(#${gradPetal2})`}
            stroke={palette.accent}
            strokeWidth="1"
            strokeOpacity="0.4"
            opacity="0.94"
          />
        </g>

        {/* Mid-Tier Petals (Tier 2 - Curved overlapping cups) */}
        <g id="rose-mid-petals">
          <path
            d="M190 220 C220 180 300 190 320 240 C280 210 220 200 190 220 Z"
            fill={`url(#${gradPetal1})`}
            stroke={palette.accent}
            strokeWidth="1"
            strokeOpacity="0.5"
            opacity="0.96"
          />
          <path
            d="M410 220 C380 180 300 190 280 240 C320 210 380 200 410 220 Z"
            fill={`url(#${gradPetal2})`}
            stroke={palette.accent}
            strokeWidth="1"
            strokeOpacity="0.5"
            opacity="0.96"
          />
          <path
            d="M210 270 C200 350 280 390 350 360 C260 380 220 330 210 270 Z"
            fill={`url(#${gradPetal1})`}
            stroke={palette.accent}
            strokeWidth="1.2"
            strokeOpacity="0.5"
            opacity="0.96"
          />
          <path
            d="M390 270 C400 350 320 390 250 360 C340 380 380 330 390 270 Z"
            fill={`url(#${gradPetal2})`}
            stroke={palette.accent}
            strokeWidth="1.2"
            strokeOpacity="0.5"
            opacity="0.96"
          />
        </g>

        {/* Inner Rose Bud Core (Tier 3 - Tight spiral whorl) */}
        <g id="rose-core">
          <ellipse cx="300" cy="270" rx="65" ry="75" fill={`url(#${gradBud})`} stroke={palette.secondary} strokeWidth="1.5" />
          <path
            d="M260 250 C270 210 330 210 340 250 C330 290 270 290 260 250 Z"
            fill={`url(#${gradPetal1})`}
            stroke={palette.accent}
            strokeWidth="1"
            opacity="0.95"
          />
          <path
            d="M280 240 C290 220 320 220 325 245 C320 265 285 265 280 240 Z"
            fill={palette.secondary}
            stroke={palette.accent}
            strokeWidth="1"
            opacity="0.9"
          />
          {/* Delicate spiral rim curve */}
          <path
            d="M275 245 Q300 230 320 242 Q305 260 288 252 Q298 245 308 248"
            fill="none"
            stroke={palette.accent}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>

        {/* Dewdrop and rim highlights */}
        <circle cx="270" cy="310" r="4" fill="#ffffff" opacity={isDark ? "0.8" : "0.95"} />
        <ellipse cx="355" cy="330" rx="3" ry="5" transform="rotate(-25 355 330)" fill="#ffffff" opacity={isDark ? "0.7" : "0.9"} />
      </g>
    </svg>
  );
};
