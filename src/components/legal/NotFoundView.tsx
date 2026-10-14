import React from 'react';
import { Compass, ArrowLeft } from 'lucide-react';

interface NotFoundViewProps {
  onBack: () => void;
  isDark: boolean;
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({ onBack, isDark }) => {
  return (
    <div className="w-full max-w-md mx-auto px-4 py-16 animate-fade-in text-center">
      <div
        className={`rounded-3xl p-8 backdrop-blur-2xl border shadow-2xl ${
          isDark
            ? 'bg-obsidian-900/80 border-white/15 text-slate-200 shadow-black/80'
            : 'bg-white/80 border-slate-200/80 text-slate-800 shadow-slate-300/60'
        }`}
      >
        <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
          <Compass className="w-8 h-8 animate-spin-slow" />
        </div>

        <h1 className="font-serif text-3xl font-semibold tracking-wider mb-2 text-emerald-400">404</h1>
        <p className="font-serif italic text-lg opacity-80 mb-4">Sanctuary Not Found</p>

        <p className="text-sm text-slate-400 mb-8 leading-relaxed">
          The celebration path you are looking for does not exist or may have been privately moved.
        </p>

        <button
          onClick={onBack}
          className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-medium transition-all ${
            isDark
              ? 'bg-white/10 hover:bg-white/15 text-slate-100 border border-white/20'
              : 'bg-slate-900 hover:bg-slate-800 text-white shadow-md'
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
          Return to Sanctuary
        </button>
      </div>
    </div>
  );
};
