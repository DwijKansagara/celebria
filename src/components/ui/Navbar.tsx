import React from 'react';
import { Flower2 } from 'lucide-react';
import { FlowerType } from '../../config/recipients';
import { FlowerSelector } from './FlowerSelector';
import { ThemeToggle } from './ThemeToggle';

interface NavbarProps {
  isDark: boolean;
  onToggleTheme: () => void;
  selectedFlower: FlowerType;
  onSelectFlower: (flower: FlowerType) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  isDark,
  onToggleTheme,
  selectedFlower,
  onSelectFlower,
}) => {
  return (
    <header className="relative z-20 w-full px-4 sm:px-8 py-4 sm:py-6 max-w-7xl mx-auto flex items-center justify-between">
      {/* Brand Monogram & Title */}
      <div className="flex items-center gap-2.5">
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md border transition-all duration-300 ${
            isDark
              ? 'bg-white/10 border-white/20 text-emerald-300'
              : 'bg-white/60 border-slate-200 text-emerald-600 shadow-sm'
          }`}
        >
          <Flower2 className="w-4 h-4" />
        </div>
        <span className="font-serif text-xl sm:text-2xl font-bold tracking-wider block">
          Celebria
        </span>
      </div>

      {/* Sleek Floating Glass Pill Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        <FlowerSelector
          selectedFlower={selectedFlower}
          onSelectFlower={onSelectFlower}
          isDark={isDark}
        />
        <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
      </div>
    </header>
  );
};
