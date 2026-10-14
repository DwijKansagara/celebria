import React, { useEffect, useRef } from 'react';
import { X, ShieldCheck, HardDrive, EyeOff } from 'lucide-react';

interface StorageNoticeModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDark: boolean;
}

export const StorageNoticeModal: React.FC<StorageNoticeModalProps> = ({
  isOpen,
  onClose,
  isDark,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="storage-notice-title"
    >
      <div
        ref={modalRef}
        className={`relative w-full max-w-md rounded-3xl p-6 sm:p-7 shadow-2xl border transition-all duration-300 ${
          isDark
            ? 'bg-obsidian-900 border-white/15 text-slate-100 shadow-black'
            : 'bg-white border-slate-200 text-slate-800 shadow-slate-300/60'
        }`}
      >
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h2 id="storage-notice-title" className="text-lg font-serif font-bold tracking-tight">
              Storage & Privacy Disclosure
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl opacity-70 hover:opacity-100 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            aria-label="Close storage disclosure"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-xs leading-relaxed">
          <div className="flex items-start gap-3 p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
            <HardDrive className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-emerald-300">Functional Storage Only</span>
              <p className="mt-1 opacity-90">
                Celebria persists only your selected theme preference (<code className="px-1 py-0.5 rounded bg-black/30 font-mono">celebria_theme</code>) in your device&apos;s browser local storage.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-500/10 border border-slate-500/20">
            <EyeOff className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-200">Zero Tracking & Zero Logging</span>
              <p className="mt-1 opacity-90">
                Entered usernames are never sent to analytics, logged on external servers, or tracked across sessions.
              </p>
            </div>
          </div>

          <p className="text-[11px] text-slate-400">
            This entry gate serves as an initial personalized greeting layer. Private milestone celebrations will be released under protected authorization.
          </p>
        </div>

        <div className="mt-6 pt-4 border-t border-white/10 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-xs font-mono uppercase tracking-wider font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            Acknowledge
          </button>
        </div>
      </div>
    </div>
  );
};
