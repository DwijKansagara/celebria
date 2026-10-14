import React from 'react';
import { Sun, Moon } from 'lucide-react';

interface ThemeToggleProps {
  isDark: boolean;
  onToggle: () => void;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ isDark, onToggle }) => {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`relative inline-flex items-center justify-center p-2 rounded-xl transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
        isDark
          ? 'bg-slate-900/60 hover:bg-slate-800/80 text-amber-300 border border-white/10 shadow-sm'
          : 'bg-white/70 hover:bg-white text-slate-800 border border-slate-200/80 shadow-sm'
      }`}
      aria-label={isDark ? 'Switch to Light botanical theme' : 'Switch to Dark botanical theme'}
      title={isDark ? 'Switch to Light theme' : 'Switch to Dark theme'}
    >
      <span className="sr-only">{isDark ? 'Switch to Light theme' : 'Switch to Dark theme'}</span>
      {isDark ? (
        <Sun className="w-5 h-5 transition-transform duration-300 rotate-0 hover:rotate-45" />
      ) : (
        <Moon className="w-5 h-5 transition-transform duration-300 -rotate-12 hover:rotate-0" />
      )}
    </button>
  );
};
