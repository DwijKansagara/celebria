import React from 'react';
import { Shield } from 'lucide-react';

interface FooterProps {
  isDark: boolean;
  onOpenStorageNotice: () => void;
}

export const Footer: React.FC<FooterProps> = ({ isDark, onOpenStorageNotice }) => {
  return (
    <footer className="relative z-20 w-full px-4 sm:px-8 py-5 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] font-mono text-slate-400">
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
        <span>Celebria Platform · Phase 1 Entry Experience</span>
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onOpenStorageNotice}
          className="hover:text-emerald-400 transition-colors flex items-center gap-1.5 focus:outline-none focus-visible:underline"
        >
          <Shield className="w-3.5 h-3.5" />
          <span>Storage & Privacy</span>
        </button>
        <span className="opacity-40">|</span>
        <span className={isDark ? 'text-slate-500' : 'text-slate-400'}>
          Architected for Milestone Celebrations
        </span>
      </div>
    </footer>
  );
};
