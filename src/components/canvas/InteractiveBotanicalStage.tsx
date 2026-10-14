import React from 'react';
import { FlowerType } from '../../config/recipients';
import { FLOWERS } from '../../config/flowers';
import { BotanicalShaderCanvas } from './BotanicalShaderCanvas';
import { ProceduralBotanicalMandala } from './ProceduralBotanicalMandala';

interface InteractiveBotanicalStageProps {
  flowerType: FlowerType;
  isDark: boolean;
  reducedMotion: boolean;
  pointer: { x: number; y: number };
}

export const InteractiveBotanicalStage: React.FC<InteractiveBotanicalStageProps> = ({
  flowerType,
  isDark,
  reducedMotion,
  pointer,
}) => {
  const currentDef = FLOWERS[flowerType] || FLOWERS.rose;
  const currentPalette = isDark ? currentDef.palette.dark : currentDef.palette.light;

  return (
    <div
      className="fixed inset-0 w-full h-full overflow-hidden pointer-events-none z-0 select-none"
      aria-hidden="true"
    >
      {/* 1. Underlying WebGL Post-Processing Shader & Spore Particles */}
      <BotanicalShaderCanvas
        flowerType={flowerType}
        isDark={isDark}
        reducedMotion={reducedMotion}
        pointer={pointer}
      />

      {/* 2. Delicate Luminous Ambient Halo */}
      <div
        className="absolute inset-0 transition-opacity duration-700 ease-out pointer-events-none"
        style={{
          background: isDark
            ? `radial-gradient(ellipse at 50% 50%, ${currentPalette.glow} 0%, transparent 60%)`
            : `radial-gradient(ellipse at 50% 50%, ${currentPalette.glow} 0%, transparent 55%)`,
          opacity: isDark ? 0.35 : 0.25,
        }}
      />

      {/* 3. Top-Down 3D Procedural Botanical Mandala Stage */}
      <ProceduralBotanicalMandala
        flowerType={flowerType}
        isDark={isDark}
        reducedMotion={reducedMotion}
        pointer={pointer}
      />
    </div>
  );
};
