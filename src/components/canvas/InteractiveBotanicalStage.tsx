import React from 'react';
import { FlowerType } from '../../config/recipients.ts';
import { FLOWERS } from '../../config/flowers.ts';
import { CarType, CARS } from '../../config/motorsport.ts';
import { BotanicalShaderCanvas } from './BotanicalShaderCanvas';
import { StippledBotanicalSculpture } from './StippledBotanicalSculpture';
import { StippledMotorsportSculpture } from './StippledMotorsportSculpture';

export type AtmosphereMode = 'botanical' | 'motorsport';

interface InteractiveBotanicalStageProps {
  atmosphereMode?: AtmosphereMode;
  flowerType: FlowerType;
  carType?: CarType;
  isDark: boolean;
  reducedMotion: boolean;
  pointer: { x: number; y: number };
  isSuccess?: boolean;
}

export const InteractiveBotanicalStage: React.FC<InteractiveBotanicalStageProps> = ({
  atmosphereMode = 'botanical',
  flowerType,
  carType = 'open_wheel',
  isDark,
  reducedMotion,
  pointer,
  isSuccess = false,
}) => {
  const currentFlowerDef = FLOWERS[flowerType] || FLOWERS.rose;
  const currentCarDef = CARS[carType] || CARS.open_wheel;

  const currentGlow = atmosphereMode === 'botanical'
    ? (isDark ? currentFlowerDef.palette.dark.glow : currentFlowerDef.palette.light.glow)
    : (isDark ? currentCarDef.palette.dark.glow : currentCarDef.palette.light.glow);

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

      {/* 2. Delicate Luminous Ambient Halo positioned softly behind the sculpture */}
      <div
        className="absolute inset-0 transition-opacity duration-700 ease-out pointer-events-none"
        style={{
          background: isDark
            ? `radial-gradient(ellipse at 50% 30%, ${currentGlow} 0%, transparent 55%)`
            : `radial-gradient(ellipse at 50% 30%, ${currentGlow} 0%, transparent 50%)`,
          opacity: isDark ? 0.32 : 0.22,
        }}
      />

      {/* 3. Stippled Point-Cloud Sculpture: Botanical Flower or Motorsport Racer */}
      {atmosphereMode === 'botanical' ? (
        <StippledBotanicalSculpture
          flowerType={flowerType}
          isDark={isDark}
          reducedMotion={reducedMotion}
          pointer={pointer}
          isSuccess={isSuccess}
        />
      ) : (
        <StippledMotorsportSculpture
          carType={carType}
          isDark={isDark}
          reducedMotion={reducedMotion}
          pointer={pointer}
          isSuccess={isSuccess}
        />
      )}
    </div>
  );
};
