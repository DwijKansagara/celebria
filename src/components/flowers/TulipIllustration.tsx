import React from 'react';
import { FlowerPalette } from '../../config/flowers';

interface FlowerIllustrationProps {
  palette: FlowerPalette;
  isDark: boolean;
  className?: string;
}

export const TulipIllustration: React.FC<FlowerIllustrationProps> = ({ palette, isDark, className }) => {
  const filterId = `tulip-glow-${isDark ? 'dark' : 'light'}`;
  const gradFront = `tulip-front-${isDark ? 'dark' : 'light'}`;
  const gradSideL = `tulip-sidel-${isDark ? 'dark' : 'light'}`;
  const gradSideR = `tulip-sider-${isDark ? 'dark' : 'light'}`;
  const gradBack = `tulip-back-${isDark ? 'dark' : 'light'}`;
  const gradLeaf = `tulip-leaf-${isDark ? 'dark' : 'light'}`;

  return (
    <svg
      viewBox="0 0 600 700"
      className={className || "w-full h-full"}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Sculptural Botanical Tulip"
    >
      <defs>
        <linearGradient id={gradFront} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor={palette.accent} />
          <stop offset="55%" stopColor={palette.primary} />
          <stop offset="100%" stopColor={palette.secondary} />
        </linearGradient>
        <linearGradient id={gradSideL} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.accent} />
          <stop offset="45%" stopColor={palette.primary} />
          <stop offset="100%" stopColor={palette.secondary} />
        </linearGradient>
        <linearGradient id={gradSideR} x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={palette.accent} />
          <stop offset="45%" stopColor={palette.primary} />
          <stop offset="100%" stopColor={palette.secondary} />
        </linearGradient>
        <linearGradient id={gradBack} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor={palette.secondary} />
          <stop offset="100%" stopColor="#7c2d12" />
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
        {/* Tall, erect smooth single stem */}
        <path
          d="M300 390 Q298 520 302 690"
          fill="none"
          stroke={palette.stem}
          strokeWidth="11"
          strokeLinecap="round"
        />

        {/* Broad wrapping glaucous tulip leaves */}
        <g id="tulip-leaves">
          <path
            d="M298 470 C240 430 170 480 140 580 C180 570 240 530 298 495 Z"
            fill={`url(#${gradLeaf})`}
            stroke={palette.stem}
            strokeWidth="1.2"
            opacity="0.95"
          />
          <path d="M298 475 Q210 510 145 575" fill="none" stroke="#86efac" strokeWidth="2" opacity="0.6" />

          <path
            d="M302 510 C360 450 430 470 470 570 C410 560 350 540 304 530 Z"
            fill={`url(#${gradLeaf})`}
            stroke={palette.stem}
            strokeWidth="1.2"
            opacity="0.95"
          />
          <path d="M302 515 Q390 510 465 565" fill="none" stroke="#86efac" strokeWidth="2" opacity="0.6" />
        </g>

        {/* Tulip Cup / Goblet Silhouette */}
        <g id="tulip-cup">
          {/* 1. Interior Back Petals */}
          <path
            d="M270 240 C280 170 320 170 330 240 Z"
            fill={`url(#${gradBack})`}
            stroke={palette.secondary}
            strokeWidth="1"
            opacity="0.85"
          />
          <path
            d="M245 250 C260 190 285 200 295 260 Z"
            fill={`url(#${gradBack})`}
            stroke={palette.secondary}
            strokeWidth="1"
            opacity="0.8"
          />
          <path
            d="M355 250 C340 190 315 200 305 260 Z"
            fill={`url(#${gradBack})`}
            stroke={palette.secondary}
            strokeWidth="1"
            opacity="0.8"
          />

          {/* 2. Left Flank Petal */}
          <path
            d="M295 385 C210 370 190 250 245 190 C265 240 280 320 295 385 Z"
            fill={`url(#${gradSideL})`}
            stroke={palette.accent}
            strokeWidth="1.5"
            strokeOpacity="0.4"
            opacity="0.96"
          />

          {/* 3. Right Flank Petal */}
          <path
            d="M305 385 C390 370 410 250 355 190 C335 240 320 320 305 385 Z"
            fill={`url(#${gradSideR})`}
            stroke={palette.accent}
            strokeWidth="1.5"
            strokeOpacity="0.4"
            opacity="0.96"
          />

          {/* 4. Center Front Petal */}
          <path
            d="M290 395 C230 380 230 240 300 175 C370 240 370 380 310 395 Z"
            fill={`url(#${gradFront})`}
            stroke={palette.accent}
            strokeWidth="1.5"
            strokeOpacity="0.6"
            opacity="0.98"
          />

          {/* Silk Sheen / Highlights */}
          <path
            d="M295 360 C260 330 260 250 295 210"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity={isDark ? "0.6" : "0.85"}
          />
        </g>
      </g>
    </svg>
  );
};
