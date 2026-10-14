import React, { useState } from 'react';
import { ArrowRight, Sparkles, CheckCircle2, AlertCircle, KeyRound, RotateCcw } from 'lucide-react';
import { RecipientProfile, resolveRecipient } from '../../config/recipients';
import { FlowerType } from '../../config/recipients';
import { FLOWERS } from '../../config/flowers';

interface EntryCardProps {
  isDark: boolean;
  selectedFlower: FlowerType;
  onSelectFlower?: (flower: FlowerType) => void;
  reducedMotion: boolean;
}

export const EntryCard: React.FC<EntryCardProps> = ({
  isDark,
  selectedFlower,
  reducedMotion,
}) => {
  const [usernameInput, setUsernameInput] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState<boolean>(false);
  const [recognizedRecipient, setRecognizedRecipient] = useState<RecipientProfile | null>(null);

  const flowerDef = FLOWERS[selectedFlower] || FLOWERS.rose;
  const palette = isDark ? flowerDef.palette.dark : flowerDef.palette.light;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const recipient = resolveRecipient(usernameInput);

    if (recipient) {
      setErrorMessage(null);
      setRecognizedRecipient(recipient);
      // NOTE: We intentionally preserve the visitor's currently selected flower
      // rather than unexpectedly resetting it, as required.
    } else {
      setErrorMessage('Recipient pass-handle not recognized. Please check your spelling and try again.');
      if (!reducedMotion) {
        setIsShaking(true);
        setTimeout(() => setIsShaking(false), 500);
      }
    }
  };

  const handleReset = () => {
    setRecognizedRecipient(null);
    setErrorMessage(null);
  };

  return (
    <div
      className={`relative w-full max-w-lg mx-auto rounded-3xl p-6 sm:p-9 backdrop-blur-2xl transition-all duration-500 shadow-2xl border ${
        isDark
          ? 'bg-obsidian-900/75 border-white/12 text-slate-100 shadow-black/80'
          : 'bg-white/85 border-slate-200/90 text-slate-800 shadow-slate-400/20'
      } ${isShaking ? 'animate-shake' : ''}`}
      style={{
        boxShadow: isDark
          ? `0 20px 50px -10px rgba(0,0,0,0.7), 0 0 40px -15px ${palette.glow}`
          : `0 20px 45px -10px rgba(100,116,139,0.15), 0 0 30px -10px ${palette.glow}`,
      }}
    >
      {/* Decorative hairline corner accents */}
      <div className="absolute top-4 left-4 w-2.5 h-2.5 border-t-2 border-l-2 border-emerald-500/40 rounded-tl-sm pointer-events-none" />
      <div className="absolute top-4 right-4 w-2.5 h-2.5 border-t-2 border-r-2 border-emerald-500/40 rounded-tr-sm pointer-events-none" />
      <div className="absolute bottom-4 left-4 w-2.5 h-2.5 border-b-2 border-l-2 border-emerald-500/40 rounded-bl-sm pointer-events-none" />
      <div className="absolute bottom-4 right-4 w-2.5 h-2.5 border-b-2 border-r-2 border-emerald-500/40 rounded-br-sm pointer-events-none" />

      {/* Brand & Emblem Header */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono tracking-wider uppercase mb-3 transition-colors duration-300 border backdrop-blur-md"
          style={{
            backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)',
            borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
            color: isDark ? '#94a3b8' : '#64748b',
          }}
        >
          <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          <span>Botanical Milestone Experience</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight mb-2">
          Celebria
        </h1>

        <p className={`text-xs sm:text-sm max-w-sm mx-auto leading-relaxed ${
          isDark ? 'text-slate-400' : 'text-slate-600'
        }`}>
          {recognizedRecipient
            ? 'Personalized Recipient Sanctuary'
            : 'A private digital sanctuary for milestone celebrations. Enter your recipient pass-handle to unlock your curated experience.'}
        </p>
      </div>

      {/* Dynamic Content: Unrecognized / Initial State vs Recognized State */}
      {!recognizedRecipient ? (
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label
              htmlFor="username-input"
              className={`block text-xs font-semibold uppercase tracking-wider mb-2 ${
                isDark ? 'text-slate-300' : 'text-slate-700'
              }`}
            >
              Recipient Pass-Handle
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <KeyRound className="w-4 h-4" />
              </div>
              <input
                id="username-input"
                name="username"
                type="text"
                autoComplete="off"
                autoCorrect="off"
                spellCheck="false"
                required
                value={usernameInput}
                onChange={(e) => {
                  setUsernameInput(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="e.g. your pass-handle"
                aria-invalid={errorMessage ? 'true' : 'false'}
                aria-describedby={errorMessage ? 'username-error' : 'username-hint'}
                className={`w-full pl-10 pr-4 py-3 rounded-2xl text-sm font-mono tracking-wide transition-all duration-200 outline-none border focus:ring-2 ${
                  errorMessage
                    ? 'border-rose-500/80 bg-rose-500/10 text-rose-200 focus:ring-rose-400/50'
                    : isDark
                    ? 'bg-slate-950/60 border-white/10 text-slate-100 placeholder:text-slate-500 focus:border-emerald-500/60 focus:ring-emerald-400/30'
                    : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-emerald-500/20'
                }`}
              />
            </div>

            {/* Error Message Announcement */}
            {errorMessage && (
              <div
                id="username-error"
                role="alert"
                className="flex items-start gap-2 mt-2.5 text-xs text-rose-400 animate-slide-up"
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-500" />
                <span className="leading-snug">{errorMessage}</span>
              </div>
            )}

            {!errorMessage && (
              <p
                id="username-hint"
                className="text-[11px] text-slate-400 mt-2 font-mono flex items-center gap-1.5 opacity-80"
              >
                <span>Format: case-insensitive handle (whitespaces trimmed automatically)</span>
              </p>
            )}
          </div>

          {/* Enter Button */}
          <button
            type="submit"
            className="w-full relative group overflow-hidden py-3.5 px-6 rounded-2xl text-sm font-semibold tracking-wider uppercase text-white transition-all duration-300 transform active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 shadow-lg"
            style={{
              background: `linear-gradient(135deg, ${palette.primary} 0%, ${palette.secondary} 100%)`,
            }}
          >
            <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <span className="relative flex items-center justify-center gap-2">
              <span>Enter Celebria</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </span>
          </button>
        </form>
      ) : (
        /* Recognized Recipient Confirmation Screen */
        <div className="space-y-5 animate-fade-in" role="region" aria-live="polite">
          <div
            className={`p-5 rounded-2xl border transition-all duration-500 ${
              isDark
                ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-200'
                : 'bg-emerald-50/70 border-emerald-300 text-emerald-900'
            }`}
          >
            <div className="flex items-center gap-3 mb-2">
              <CheckCircle2 className="w-6 h-6 text-emerald-400 flex-shrink-0" />
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider opacity-75">
                  Recipient Confirmed
                </span>
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-100">
                  {recognizedRecipient.welcomeHeadline}
                </h2>
              </div>
            </div>

            <p className="text-sm font-medium mt-3 leading-relaxed">
              {recognizedRecipient.confirmationMessage}
            </p>

            {recognizedRecipient.subtext && (
              <p className={`text-xs mt-2 leading-relaxed opacity-90 ${
                isDark ? 'text-slate-300' : 'text-slate-600'
              }`}>
                {recognizedRecipient.subtext}
              </p>
            )}
          </div>

          {/* Information & Architecture Disclosure */}
          <div
            className={`p-3.5 rounded-xl text-xs space-y-1.5 border font-mono ${
              isDark
                ? 'bg-slate-950/40 border-white/5 text-slate-400'
                : 'bg-slate-100/70 border-slate-200 text-slate-600'
            }`}
          >
            <div className="flex justify-between items-center">
              <span>Recipient:</span>
              <span className="font-semibold text-slate-200">{recognizedRecipient.displayName}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Handle:</span>
              <span className="text-emerald-400">@{recognizedRecipient.username}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Active Botanical:</span>
              <span className="text-slate-200">{flowerDef.name} ({flowerDef.scientificName})</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Gate Status:</span>
              <span className="text-amber-400">Phase 1 Entry Verified</span>
            </div>
          </div>

          {/* Reset / Return button */}
          <button
            type="button"
            onClick={handleReset}
            className={`w-full py-2.5 px-4 rounded-xl text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2 transition-all duration-200 border focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
              isDark
                ? 'bg-slate-900/60 hover:bg-slate-800 border-white/10 text-slate-300'
                : 'bg-white hover:bg-slate-100 border-slate-300 text-slate-700'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Verify Another Pass-Handle</span>
          </button>
        </div>
      )}

      {/* Security Baseline Notice */}
      <div className="mt-6 pt-4 border-t border-white/5 text-center">
        <p className={`text-[11px] leading-relaxed ${
          isDark ? 'text-slate-500' : 'text-slate-500'
        }`}>
          Personalized entry gate for milestone celebrations. Private birthday content remains protected until authorized release.
        </p>
      </div>
    </div>
  );
};
