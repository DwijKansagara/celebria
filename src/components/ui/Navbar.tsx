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
      <div className="flex items-center gap-3">
        <div
          className={`w-9 h-9 rounded-2xl flex items-center justify-center shadow-md border transition-all duration-300 ${
            isDark
              ? 'bg-slate-900/80 border-white/10 text-emerald-400'
              : 'bg-white/80 border-slate-200 text-emerald-600'
          }`}
        >
          <Flower2 className="w-5 h-5 animate-pulse" />
        </div>
        <div>
          <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight block leading-tight">
            Celebria
          </span>
          <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block -mt-0.5">
            Phase 1 · Entry Gate
          </span>
        </div>
      </div>

      {/* Action Controls */}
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
