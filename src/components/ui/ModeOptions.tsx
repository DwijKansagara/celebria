import React from 'react';
import { Gift, HeartHandshake } from 'lucide-react';

export type PortalMode = 'receive' | 'make';

interface ModeOptionsProps {
  currentMode: PortalMode;
  onSelectMode: (mode: PortalMode) => void;
  isDark: boolean;
}

export const ModeOptions: React.FC<ModeOptionsProps> = ({
  currentMode,
  onSelectMode,
  isDark,
}) => {
  return (
    <section
      aria-label="Celebration mode options"
      className="w-full max-w-sm sm:max-w-xl mx-auto mt-8 px-2"
    >
      <div
        role="tablist"
        aria-label="Choose to make or receive a gift"
        className="grid grid-cols-1 sm:grid-cols-2 gap-3.5"
      >
        {/* Receive a gift option (Default) */}
        <button
          role="tab"
          id="tab-receive"
          aria-selected={currentMode === 'receive'}
          aria-controls="panel-receive"
          tabIndex={currentMode === 'receive' ? 0 : -1}
          type="button"
          onClick={() => onSelectMode('receive')}
          className={`group relative flex items-center gap-3.5 p-4 rounded-2xl text-left transition-all duration-300 backdrop-blur-xl border cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
            currentMode === 'receive'
              ? isDark
                ? 'bg-white/10 border-emerald-400/40 text-slate-100 shadow-lg shadow-emerald-500/10 ring-1 ring-emerald-400/30'
                : 'bg-white/85 border-emerald-500/50 text-slate-900 shadow-lg shadow-emerald-600/10 ring-1 ring-emerald-500/40'
              : isDark
                ? 'bg-obsidian-900/40 hover:bg-white/5 border-white/10 text-slate-300 hover:text-white'
                : 'bg-white/45 hover:bg-white/70 border-slate-200/70 text-slate-600 hover:text-slate-900'
          }`}
        >
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors duration-300 ${
              currentMode === 'receive'
                ? isDark
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-emerald-600 text-white shadow-sm'
                : isDark
                  ? 'bg-white/5 text-slate-400 group-hover:text-slate-200 border border-white/5'
                  : 'bg-slate-100 text-slate-500 group-hover:text-slate-700 border border-slate-200'
            }`}
          >
            <HeartHandshake className="w-5 h-5" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="font-serif text-sm font-semibold tracking-wide">
                Receive a gift
              </span>
              {currentMode === 'receive' && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5 leading-snug">
              Enter the gift username someone shared with you.
            </p>
          </div>
        </button>

        {/* Make a gift option */}
        <button
          role="tab"
          id="tab-make"
          aria-selected={currentMode === 'make'}
          aria-controls="panel-make"
          tabIndex={currentMode === 'make' ? 0 : -1}
          type="button"
          onClick={() => onSelectMode('make')}
          className={`group relative flex items-center gap-3.5 p-4 rounded-2xl text-left transition-all duration-300 backdrop-blur-xl border cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
            currentMode === 'make'
              ? isDark
                ? 'bg-white/10 border-emerald-400/40 text-slate-100 shadow-lg shadow-emerald-500/10 ring-1 ring-emerald-400/30'
                : 'bg-white/85 border-emerald-500/50 text-slate-900 shadow-lg shadow-emerald-600/10 ring-1 ring-emerald-500/40'
              : isDark
                ? 'bg-obsidian-900/40 hover:bg-white/5 border-white/10 text-slate-300 hover:text-white'
                : 'bg-white/45 hover:bg-white/70 border-slate-200/70 text-slate-600 hover:text-slate-900'
          }`}
        >
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors duration-300 ${
              currentMode === 'make'
                ? isDark
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-emerald-600 text-white shadow-sm'
                : isDark
                  ? 'bg-white/5 text-slate-400 group-hover:text-slate-200 border border-white/5'
                  : 'bg-slate-100 text-slate-500 group-hover:text-slate-700 border border-slate-200'
            }`}
          >
            <Gift className="w-5 h-5" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="font-serif text-sm font-semibold tracking-wide">
                Make a gift
              </span>
              {currentMode === 'make' && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5 leading-snug">
              Create something personal for someone special.
            </p>
          </div>
        </button>
      </div>
    </section>
  );
};
