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
  // Dual-slot state for seamless crossfading without flash or empty frame
  const [currentFlower, setCurrentFlower] = useState<FlowerType>(flowerType);
  const [previousFlower, setPreviousFlower] = useState<FlowerType | null>(null);
  const [isCrossfading, setIsCrossfading] = useState<boolean>(false);

  useEffect(() => {
    if (flowerType !== currentFlower) {
      if (reducedMotion) {
        // Instant switch in reduced motion mode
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

  // Subtle pointer parallax offset (gentle depth)
  const parallaxX = reducedMotion ? 0 : pointer.x * 14;
  const parallaxY = reducedMotion ? 0 : pointer.y * 10;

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

      {/* 2. Ambient Radial Lighting Dome */}
      <div
        className="absolute inset-0 transition-colors duration-700 ease-out"
        style={{
          background: isDark
            ? `radial-gradient(circle at 50% 45%, ${currentPalette.glow} 0%, transparent 65%)`
            : `radial-gradient(circle at 50% 45%, ${currentPalette.glow} 0%, transparent 60%)`,
        }}
      />

      {/* 3. Sculptural Flower Stage with Breathing and Parallax */}
      <div
        className={`absolute inset-0 flex items-center justify-center transition-transform duration-300 ease-out ${
          reducedMotion ? '' : 'animate-breathe-slow'
        }`}
        style={{
          transform: `translate3d(${parallaxX}px, ${parallaxY}px, 0)`,
        }}
      >
        <div className="relative w-[340px] h-[400px] sm:w-[480px] sm:h-[560px] md:w-[560px] md:h-[650px] max-h-[85vh] transition-all duration-500">
          {/* Previous flower fading out during transition */}
          {previousFlower && isCrossfading && (
            <div className="absolute inset-0 w-full h-full opacity-0 scale-95 transition-all duration-500 ease-out pointer-events-none">
              <FlowerRenderer flowerType={previousFlower} isDark={isDark} />
            </div>
          )}

          {/* Current flower dissolving in */}
          <div
            className={`absolute inset-0 w-full h-full transition-all duration-500 ease-out ${
              isCrossfading ? 'opacity-100 scale-100' : 'opacity-100 scale-100'
            }`}
          >
            <FlowerRenderer flowerType={currentFlower} isDark={isDark} />
          </div>
        </div>
      </div>

      {/* 4. Film Grain Overlay Fallback for CSS Only */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-overlay"
        style={{
          backgroundImage: `radial-gradient(${isDark ? '#ffffff' : '#000000'} 1px, transparent 1px)`,
          backgroundSize: '16px 16px',
        }}
      />
    </div>
  );
};
