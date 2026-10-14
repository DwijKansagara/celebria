import React, { useState, useEffect } from 'react';
import { FlowerType } from '../../config/recipients';
import { FLOWERS } from '../../config/flowers';
import { FlowerRenderer } from '../flowers/FlowerRenderer';
import { BotanicalShaderCanvas } from './BotanicalShaderCanvas';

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
  const [currentFlower, setCurrentFlower] = useState<FlowerType>(flowerType);
  const [previousFlower, setPreviousFlower] = useState<FlowerType | null>(null);
  const [isCrossfading, setIsCrossfading] = useState<boolean>(false);

  useEffect(() => {
    if (flowerType !== currentFlower) {
      if (reducedMotion) {
        setCurrentFlower(flowerType);
        setPreviousFlower(null);
        setIsCrossfading(false);
      } else {
        setPreviousFlower(currentFlower);
        setCurrentFlower(flowerType);
        setIsCrossfading(true);

        const timer = setTimeout(() => {
          setIsCrossfading(false);
          setPreviousFlower(null);
        }, 500);

        return () => clearTimeout(timer);
      }
    }
  }, [flowerType, currentFlower, reducedMotion]);

  // Subtle pointer parallax offset
  const parallaxX = reducedMotion ? 0 : pointer.x * 12;
  const parallaxY = reducedMotion ? 0 : pointer.y * 8;

  const currentDef = FLOWERS[currentFlower] || FLOWERS.rose;
  const currentPalette = isDark ? currentDef.palette.dark : currentDef.palette.light;

  return (
    <div
      className="fixed inset-0 w-full h-full overflow-hidden pointer-events-none z-0 select-none"
      aria-hidden="true"
    >
      {/* 1. Underlying WebGL Post-Processing Shader & Spore Particles */}
      <BotanicalShaderCanvas
        flowerType={currentFlower}
        isDark={isDark}
        reducedMotion={reducedMotion}
        pointer={pointer}
      />

      {/* 2. Delicate Luminous Ambient Halo (Reduced fog by >80% for pristine clarity) */}
      <div
        className="absolute inset-0 transition-opacity duration-700 ease-out pointer-events-none"
        style={{
          background: isDark
            ? `radial-gradient(ellipse at 50% 42%, ${currentPalette.glow} 0%, transparent 55%)`
            : `radial-gradient(ellipse at 50% 42%, ${currentPalette.glow} 0%, transparent 50%)`,
          opacity: isDark ? 0.45 : 0.35,
        }}
      />

      {/* 3. Sculptural Flower Stage - Scaled Up to 80-85% Viewport Height so Petals Radiate Around Card */}
      <div
        className={`absolute inset-0 flex items-center justify-center transition-transform duration-500 ease-out ${
          reducedMotion ? '' : 'animate-breathe-slow'
        }`}
        style={{
          transform: `translate3d(${parallaxX}px, ${parallaxY - 15}px, 0)`,
        }}
      >
        <div className="relative w-[92vw] sm:w-[86vw] md:w-[78vw] max-w-[840px] h-[78vh] sm:h-[84vh] max-h-[920px] transition-all duration-500 flex items-center justify-center">
          {/* Previous flower fading out */}
          {previousFlower && isCrossfading && (
            <div className="absolute inset-0 w-full h-full opacity-0 scale-95 transition-all duration-500 ease-out pointer-events-none">
              <FlowerRenderer flowerType={previousFlower} isDark={isDark} />
            </div>
          )}

          {/* Current flower dissolving in with crisp, sharp botanical layers */}
          <div
            className={`absolute inset-0 w-full h-full transition-all duration-500 ease-out ${
              isCrossfading ? 'opacity-100 scale-100' : 'opacity-100 scale-100'
            }`}
          >
            <FlowerRenderer flowerType={currentFlower} isDark={isDark} />
          </div>
        </div>
      </div>
    </div>
  );
};
