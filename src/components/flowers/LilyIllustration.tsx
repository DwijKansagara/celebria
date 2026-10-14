import React from 'react';
import { FlowerPalette } from '../../config/flowers';

interface FlowerIllustrationProps {
  palette: FlowerPalette;
  isDark: boolean;
  className?: string;
}

export const LilyIllustration: React.FC<FlowerIllustrationProps> = ({ palette, isDark, className }) => {
  const filterId = `lily-glow-${isDark ? 'dark' : 'light'}`;
  const gradPetal = `lily-p-${isDark ? 'dark' : 'light'}`;
  const gradThroat = `lily-t-${isDark ? 'dark' : 'light'}`;
  const antherColor = isDark ? '#fbbf24' : '#d97706';

  return (
    <svg
      viewBox="0 0 600 700"
      className={className || "w-full h-full"}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Sculptural Botanical Lily"
    >
      <defs>
        <radialGradient id={gradThroat} cx="50%" cy="55%" r="45%">
          <stop offset="0%" stopColor="#4ade80" stopOpacity="0.9" />
          <stop offset="50%" stopColor={palette.accent} stopOpacity="0.8" />
          <stop offset="100%" stopColor={palette.primary} stopOpacity="0.95" />
        </radialGradient>
        <linearGradient id={gradPetal} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="65%" stopColor={palette.secondary} />
          <stop offset="100%" stopColor={palette.leaf} stopOpacity="0.8" />
        </linearGradient>
        <filter id={filterId} x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor={palette.glow} floodOpacity="0.35" />
        </filter>
      </defs>

      <g filter={`url(#${filterId})`}>
        {/* Graceful slender stem */}
        <path
          d="M300 420 Q295 530 305 690"
          fill="none"
          stroke={palette.stem}
          strokeWidth="9"
          strokeLinecap="round"
        />

        {/* Slender lanceolate leaves clasping the stem */}
        <path
          d="M298 480 C240 450 160 480 110 520 C180 520 250 495 298 490 Z"
          fill={palette.leaf}
          stroke={palette.stem}
          strokeWidth="1"
          opacity="0.95"
        />
        <path
          d="M302 540 C370 510 450 530 500 580 C430 580 350 555 304 550 Z"
          fill={palette.leaf}
          stroke={palette.stem}
          strokeWidth="1"
          opacity="0.95"
        />

        {/* Lily Petals (Distinctive 6-pointed flared star with recurved tips) */}
        {/* 1. Top Petal */}
        <path
          d="M300 370 C270 270 260 160 300 90 C340 160 330 270 300 370 Z"
          fill={`url(#${gradPetal})`}
          stroke={palette.secondary}
          strokeWidth="1.5"
          opacity="0.98"
        />
        <path d="M300 360 Q300 220 300 100" fill="none" stroke="#86efac" strokeWidth="1.8" opacity="0.6" />

        {/* 2. Top-Left Petal */}
        <path
          d="M300 370 C240 310 140 220 100 190 C150 250 210 330 300 370 Z"
          fill={`url(#${gradPetal})`}
          stroke={palette.secondary}
          strokeWidth="1.5"
          opacity="0.95"
        />
        <path d="M300 365 Q200 280 110 200" fill="none" stroke="#86efac" strokeWidth="1.8" opacity="0.6" />

        {/* 3. Top-Right Petal */}
        <path
          d="M300 370 C360 310 460 220 500 190 C450 250 390 330 300 370 Z"
          fill={`url(#${gradPetal})`}
          stroke={palette.secondary}
          strokeWidth="1.5"
          opacity="0.95"
        />
        <path d="M300 365 Q400 280 490 200" fill="none" stroke="#86efac" strokeWidth="1.8" opacity="0.6" />

        {/* 4. Bottom-Left Petal */}
        <path
          d="M300 370 C220 370 140 390 90 440 C160 440 240 410 300 370 Z"
          fill={`url(#${gradPetal})`}
          stroke={palette.secondary}
          strokeWidth="1.5"
          opacity="0.98"
        />
        <path d="M300 375 Q190 410 100 435" fill="none" stroke="#86efac" strokeWidth="1.8" opacity="0.6" />

        {/* 5. Bottom-Right Petal */}
        <path
          d="M300 370 C380 370 460 390 510 440 C440 440 360 410 300 370 Z"
          fill={`url(#${gradPetal})`}
          stroke={palette.secondary}
          strokeWidth="1.5"
          opacity="0.98"
        />
        <path d="M300 375 Q410 410 500 435" fill="none" stroke="#86efac" strokeWidth="1.8" opacity="0.6" />

        {/* 6. Front Apron Petal */}
        <path
          d="M300 370 C270 410 260 470 300 520 C340 470 330 410 300 370 Z"
          fill={`url(#${gradPetal})`}
          stroke={palette.secondary}
          strokeWidth="1.5"
          opacity="0.98"
        />
        <path d="M300 375 Q300 450 300 510" fill="none" stroke="#86efac" strokeWidth="1.8" opacity="0.6" />

        {/* Throat core */}
        <circle cx="300" cy="370" r="32" fill={`url(#${gradThroat})`} stroke="#4ade80" strokeWidth="1" />

        {/* Papillae */}
        <g id="lily-papillae" fill={isDark ? '#fbbf24' : '#b45309'} opacity="0.8">
          <circle cx="288" cy="340" r="2.5" />
          <circle cx="312" cy="340" r="2.5" />
          <circle cx="295" cy="320" r="2.5" />
          <circle cx="305" cy="320" r="2.5" />
          <circle cx="280" cy="360" r="2.5" />
          <circle cx="320" cy="360" r="2.5" />
          <circle cx="290" cy="390" r="2.5" />
          <circle cx="310" cy="390" r="2.5" />
        </g>

        {/* 6 Arching Filaments with Pollen Anthers + Central Style/Stigma */}
        <path d="M300 370 Q270 320 250 250" fill="none" stroke="#f1f5f9" strokeWidth="3" />
        <ellipse cx="250" cy="250" rx="10" ry="4.5" transform="rotate(-30 250 250)" fill={antherColor} stroke="#78350f" strokeWidth="1" />

        <path d="M300 370 Q330 320 350 250" fill="none" stroke="#f1f5f9" strokeWidth="3" />
        <ellipse cx="350" cy="250" rx="10" ry="4.5" transform="rotate(30 350 250)" fill={antherColor} stroke="#78350f" strokeWidth="1" />

        <path d="M300 370 Q240 360 210 330" fill="none" stroke="#f1f5f9" strokeWidth="3" />
        <ellipse cx="210" cy="330" rx="10" ry="4.5" transform="rotate(-65 210 330)" fill={antherColor} stroke="#78350f" strokeWidth="1" />

        <path d="M300 370 Q360 360 390 330" fill="none" stroke="#f1f5f9" strokeWidth="3" />
        <ellipse cx="390" cy="330" rx="10" ry="4.5" transform="rotate(65 390 330)" fill={antherColor} stroke="#78350f" strokeWidth="1" />

        <path d="M300 370 Q270 410 240 430" fill="none" stroke="#f1f5f9" strokeWidth="3" />
        <ellipse cx="240" cy="430" rx="10" ry="4.5" transform="rotate(20 240 430)" fill={antherColor} stroke="#78350f" strokeWidth="1" />

        <path d="M300 370 Q330 410 360 430" fill="none" stroke="#f1f5f9" strokeWidth="3" />
        <ellipse cx="360" cy="430" rx="10" ry="4.5" transform="rotate(-20 360 430)" fill={antherColor} stroke="#78350f" strokeWidth="1" />

        {/* Central Pistil/Style */}
        <path d="M300 370 Q295 300 295 230" fill="none" stroke="#4ade80" strokeWidth="3.5" />
        <circle cx="295" cy="230" r="5.5" fill="#16a34a" stroke="#15803d" strokeWidth="1" />
      </g>
    </svg>
  );
};
