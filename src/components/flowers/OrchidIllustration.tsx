import React from 'react';
import { FlowerPalette } from '../../config/flowers';

interface FlowerIllustrationProps {
  palette: FlowerPalette;
  isDark: boolean;
  className?: string;
}

export const OrchidIllustration: React.FC<FlowerIllustrationProps> = ({ palette, isDark, className }) => {
  const filterId = `orchid-glow-${isDark ? 'dark' : 'light'}`;
  const gradWingL = `orchid-wl-${isDark ? 'dark' : 'light'}`;
  const gradWingR = `orchid-wr-${isDark ? 'dark' : 'light'}`;
  const gradSepal = `orchid-sep-${isDark ? 'dark' : 'light'}`;
  const gradLip = `orchid-lip-${isDark ? 'dark' : 'light'}`;

  return (
    <svg
      viewBox="0 0 600 700"
      className={className || "w-full h-full"}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Sculptural Botanical Orchid"
    >
      <defs>
        <radialGradient id={gradWingL} cx="40%" cy="50%" r="60%">
          <stop offset="0%" stopColor="#f5d0fe" />
          <stop offset="45%" stopColor={palette.accent} />
          <stop offset="85%" stopColor={palette.primary} />
          <stop offset="100%" stopColor={palette.secondary} />
        </radialGradient>
        <radialGradient id={gradWingR} cx="60%" cy="50%" r="60%">
          <stop offset="0%" stopColor="#f5d0fe" />
          <stop offset="45%" stopColor={palette.accent} />
          <stop offset="85%" stopColor={palette.primary} />
          <stop offset="100%" stopColor={palette.secondary} />
        </radialGradient>
        <linearGradient id={gradSepal} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor={palette.accent} />
          <stop offset="60%" stopColor={palette.primary} />
          <stop offset="100%" stopColor={palette.secondary} />
        </linearGradient>
        <radialGradient id={gradLip} cx="50%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="25%" stopColor="#f43f5e" />
          <stop offset="80%" stopColor={palette.secondary} />
          <stop offset="100%" stopColor="#4a044e" />
        </radialGradient>
        <filter id={filterId} x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor={palette.glow} floodOpacity="0.35" />
        </filter>
      </defs>

      <g filter={`url(#${filterId})`}>
        {/* Arching, wiry orchid spray stem */}
        <path
          d="M300 420 Q310 520 295 690"
          fill="none"
          stroke={palette.stem}
          strokeWidth="7"
          strokeLinecap="round"
        />

        {/* Thick, fleshy basal foliage */}
        <path
          d="M295 560 C230 520 130 550 90 620 C160 640 250 600 295 580 Z"
          fill={palette.leaf}
          stroke={palette.stem}
          strokeWidth="1.2"
          opacity="0.95"
        />
        <path
          d="M298 600 C370 560 470 580 510 650 C440 670 350 640 298 620 Z"
          fill={palette.leaf}
          stroke={palette.stem}
          strokeWidth="1.2"
          opacity="0.95"
        />

        {/* Unopened floral bud on graceful side branch */}
        <path d="M300 440 Q360 410 400 420" fill="none" stroke={palette.stem} strokeWidth="4" />
        <ellipse cx="410" cy="420" rx="14" ry="9" transform="rotate(-15 410 420)" fill={palette.primary} stroke={palette.accent} strokeWidth="1" />

        {/* Orchid Floral Architecture */}
        <g id="orchid-bloom">
          {/* 1. Dorsal Sepal */}
          <path
            d="M300 310 C270 230 250 140 300 110 C350 140 330 230 300 310 Z"
            fill={`url(#${gradSepal})`}
            stroke={palette.accent}
            strokeWidth="1.2"
            opacity="0.95"
          />

          {/* 2. Left Lateral Sepal */}
          <path
            d="M300 330 C230 350 150 420 170 480 C230 460 280 390 300 330 Z"
            fill={`url(#${gradSepal})`}
            stroke={palette.accent}
            strokeWidth="1.2"
            opacity="0.92"
          />

          {/* 3. Right Lateral Sepal */}
          <path
            d="M300 330 C370 350 450 420 430 480 C370 460 320 390 300 330 Z"
            fill={`url(#${gradSepal})`}
            stroke={palette.accent}
            strokeWidth="1.2"
            opacity="0.92"
          />

          {/* 4. Left Wing Petal (Spreading wide beyond card) */}
          <path
            d="M300 310 C240 240 120 220 80 300 C110 390 230 390 300 320 Z"
            fill={`url(#${gradWingL})`}
            stroke={palette.accent}
            strokeWidth="1.5"
            opacity="0.98"
          />

          {/* 5. Right Wing Petal (Spreading wide beyond card) */}
          <path
            d="M300 310 C360 240 480 220 520 300 C490 390 370 390 300 320 Z"
            fill={`url(#${gradWingR})`}
            stroke={palette.accent}
            strokeWidth="1.5"
            opacity="0.98"
          />

          {/* 6. Intricate Sculpted Labellum (Lip Petal) */}
          <g id="orchid-lip">
            <path
              d="M275 315 C260 290 270 275 285 295 Z"
              fill="#be123c"
              stroke="#881337"
              strokeWidth="1"
              opacity="0.95"
            />
            <path
              d="M325 315 C340 290 330 275 315 295 Z"
              fill="#be123c"
              stroke="#881337"
              strokeWidth="1"
              opacity="0.95"
            />

            {/* Mid-lobe */}
            <path
              d="M300 325 C260 345 250 400 280 430 Q290 440 280 455 Q300 445 300 430 Q300 445 320 455 Q310 440 320 430 C350 400 340 345 300 325 Z"
              fill={`url(#${gradLip})`}
              stroke="#f43f5e"
              strokeWidth="1.5"
            />

            {/* Crested Callus */}
            <circle cx="300" cy="328" r="8" fill="#facc15" stroke="#78350f" strokeWidth="1.2" />
            <circle cx="300" cy="328" r="3.5" fill="#dc2626" />

            {/* Column */}
            <path
              d="M294 300 C294 280 306 280 306 300 C306 315 294 315 294 300 Z"
              fill="#ffffff"
              stroke="#cbd5e1"
              strokeWidth="1.2"
            />
            <circle cx="300" cy="285" r="4.5" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.8" />
          </g>
        </g>
      </g>
    </svg>
  );
};
