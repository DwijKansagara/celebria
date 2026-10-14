import React from 'react';
import { Flower2, Gauge } from 'lucide-react';
import { FlowerType } from '../../config/recipients.ts';
import { CarType } from '../../config/motorsport.ts';
import { FlowerSelector } from './FlowerSelector.tsx';
import { ThemeToggle } from './ThemeToggle.tsx';
import { AtmosphereMode } from '../canvas/InteractiveBotanicalStage.tsx';

interface NavbarProps {
  isDark: boolean;
  onToggleTheme: () => void;
  atmosphereMode?: AtmosphereMode;
  onSelectMode?: (mode: AtmosphereMode) => void;
  selectedFlower: FlowerType;
  onSelectFlower: (flower: FlowerType) => void;
  selectedCar?: CarType;
  onSelectCar?: (car: CarType) => void;
  onLogoClick?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  isDark,
  onToggleTheme,
  atmosphereMode = 'botanical',
  onSelectMode,
  selectedFlower,
  onSelectFlower,
  selectedCar = 'open_wheel',
  onSelectCar,
  onLogoClick,
}) => {
  return (
    <header className="relative z-20 w-full px-4 sm:px-8 py-4 sm:py-6 max-w-7xl mx-auto flex items-center justify-between">
      {/* Brand Monogram & Title */}
      <button
        type="button"
        onClick={onLogoClick}
        className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-full"
      >
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md border transition-all duration-300 ${
            isDark
              ? 'bg-white/10 border-white/20 text-emerald-300'
              : 'bg-white/60 border-slate-200 text-emerald-600 shadow-sm'
          }`}
        >
          {atmosphereMode === 'botanical' ? (
            <Flower2 className="w-4 h-4" />
          ) : (
            <Gauge className="w-4 h-4" />
          )}
        </div>
        <span className="font-serif text-xl sm:text-2xl font-bold tracking-wider block">
          Celebria
        </span>
      </button>

      {/* Sleek Floating Glass Pill Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        <FlowerSelector
          atmosphereMode={atmosphereMode}
          onSelectMode={onSelectMode}
          selectedFlower={selectedFlower}
          onSelectFlower={onSelectFlower}
          selectedCar={selectedCar}
          onSelectCar={onSelectCar}
          isDark={isDark}
        />
        <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
      </div>
    </header>
  );
};
