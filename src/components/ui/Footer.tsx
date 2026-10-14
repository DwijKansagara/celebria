import React from 'react';
import { Shield } from 'lucide-react';

interface FooterProps {
  isDark: boolean;
  onOpenStorageNotice: () => void;
}

export const Footer: React.FC<FooterProps> = ({ isDark, onOpenStorageNotice }) => {
  return (
    <footer className="relative z-20 w-full px-4 sm:px-8 py-4 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs font-sans text-slate-400">
      <div className="flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>
          Celebria · Private Celebration Experience
        </span>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenStorageNotice}
          className="hover:text-emerald-400 transition-colors flex items-center gap-1.5 focus:outline-none focus-visible:underline cursor-pointer"
        >
          <Shield className="w-3.5 h-3.5" />
          <span>Storage & Privacy</span>
        </button>
      </div>
    </footer>
  );
};
