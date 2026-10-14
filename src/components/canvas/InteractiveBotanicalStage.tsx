import React from 'react';
import { FlowerType } from '../../config/recipients.ts';
import { FLOWERS } from '../../config/flowers.ts';
import { BotanicalShaderCanvas } from './BotanicalShaderCanvas';
import { StippledBotanicalSculpture } from './StippledBotanicalSculpture';

interface InteractiveBotanicalStageProps {
  flowerType: FlowerType;
  isDark: boolean;
  reducedMotion: boolean;
  pointer: { x: number; y: number };
  isSuccess?: boolean;
}

export const InteractiveBotanicalStage: React.FC<InteractiveBotanicalStageProps> = ({
  flowerType,
  isDark,
  reducedMotion,
  pointer,
  isSuccess = false,
}) => {
  const currentDef = FLOWERS[flowerType] || FLOWERS.rose;
  const currentPalette = isDark ? currentDef.palette.dark : currentDef.palette.light;

  return (
    <div
      className="fixed inset-0 w-full h-full overflow-hidden pointer-events-none z-0 select-none"
      aria-hidden="true"
    >
      {/* 1. Underlying Atmospheric Fluid Shader & Refined Grain Canvas */}
      <BotanicalShaderCanvas
        flowerType={flowerType}
        isDark={isDark}
        reducedMotion={reducedMotion}
        pointer={pointer}
      />

      {/* 2. Delicate Luminous Ambient Halo positioned softly behind the bloom */}
      <div
        className="absolute inset-0 transition-opacity duration-700 ease-out pointer-events-none"
        style={{
          background: isDark
            ? `radial-gradient(ellipse at 50% 30%, ${currentPalette.glow} 0%, transparent 55%)`
            : `radial-gradient(ellipse at 50% 30%, ${currentPalette.glow} 0%, transparent 50%)`,
          opacity: isDark ? 0.32 : 0.22,
        }}
      />

      {/* 3. Stippled Botanical Point-Cloud Sculpture (Bloom above card, stem passing behind and below) */}
      <StippledBotanicalSculpture
        flowerType={flowerType}
        isDark={isDark}
        reducedMotion={reducedMotion}
        pointer={pointer}
        isSuccess={isSuccess}
      />
    </div>
  );
};
