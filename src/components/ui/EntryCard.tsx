import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, AlertCircle, Sparkles, RotateCcw } from 'lucide-react';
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
    } else {
      setErrorMessage('Username not recognized. Please check the spelling and try again.');
      if (!reducedMotion) {
        setIsShaking(true);
        setTimeout(() => setIsShaking(false), 500);
      }
    }
  };

  const handleReset = () => {
    setRecognizedRecipient(null);
    setErrorMessage(null);
    setUsernameInput('');
  };

  return (
    <div
      className={`relative w-full max-w-sm sm:max-w-md mx-auto rounded-3xl p-6 sm:p-8 transition-all duration-500 ${
        isShaking ? 'animate-shake' : ''
      }`}
      style={{
        background: isDark ? 'rgba(15, 15, 20, 0.35)' : 'rgba(255, 255, 255, 0.45)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: isDark ? '1px solid rgba(255, 255, 255, 0.15)' : '1px solid rgba(255, 255, 255, 0.75)',
        boxShadow: isDark
          ? `0 24px 50px -12px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 0 30px -10px ${palette.glow}`
          : `0 24px 50px -12px rgba(100, 116, 139, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.85), 0 0 25px -10px ${palette.glow}`,
      }}
    >
      {/* Brand Header */}
      <div className="text-center mb-6">
        <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight mb-2">
          Celebria
        </h1>

        <p className={`text-xs sm:text-sm max-w-xs mx-auto leading-relaxed ${
          isDark ? 'text-slate-300' : 'text-slate-600'
        }`}>
          {recognizedRecipient
            ? 'Your celebration has been unlocked.'
            : 'Enter your username to unlock your celebration.'}
        </p>
      </div>

      {/* Dynamic Content: Entry Form vs Recognized Celebration */}
      {!recognizedRecipient ? (
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label
              htmlFor="username-input"
              className={`block text-xs font-medium tracking-wide mb-2 ${
                isDark ? 'text-slate-200' : 'text-slate-700'
              }`}
            >
              Enter your name or username
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Sparkles className="w-4 h-4 opacity-70" />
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
                placeholder="Username"
                aria-invalid={errorMessage ? 'true' : 'false'}
                aria-describedby={errorMessage ? 'username-error' : undefined}
                className={`w-full pl-10 pr-4 py-3 rounded-2xl text-sm font-sans tracking-wide transition-all duration-200 outline-none ${
                  errorMessage
                    ? 'border border-rose-500/80 bg-rose-500/10 text-rose-200 focus:ring-2 focus:ring-rose-400/40'
                    : isDark
                    ? 'bg-black/30 border border-white/12 text-slate-100 placeholder:text-slate-500 focus:border-white/35 focus:ring-1 focus:ring-white/20'
                    : 'bg-white/60 border border-slate-300/80 text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:ring-1 focus:ring-slate-300'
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
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-400" />
                <span className="leading-snug">{errorMessage}</span>
              </div>
            )}
          </div>

          {/* Translucent Glass Pill Button */}
          <button
            type="submit"
            className={`w-full relative group overflow-hidden py-3 px-6 rounded-2xl text-sm font-medium tracking-wide transition-all duration-300 transform active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer ${
              isDark
                ? 'bg-white/10 hover:bg-white/15 text-white border border-white/20 hover:border-white/35 shadow-sm hover:shadow-[0_0_20px_rgba(255,255,255,0.15)]'
                : 'bg-slate-900/85 hover:bg-slate-900 text-white border border-slate-700/50 shadow-md'
            }`}
          >
            <span className="relative flex items-center justify-center gap-2">
              <span>Enter Celebria</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </span>
          </button>
        </form>
      ) : (
        /* Recognized Recipient Celebration State */
        <div className="space-y-5 animate-fade-in text-center" role="region" aria-live="polite">
          <div
            className={`p-6 rounded-2xl border transition-all duration-500 ${
              isDark
                ? 'bg-white/5 border-white/12 text-slate-100'
                : 'bg-white/60 border-slate-200 text-slate-800'
            }`}
          >
            <div className="flex justify-center mb-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>

            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-100 mb-2">
              {recognizedRecipient.welcomeHeadline}
            </h2>

            <p className="text-sm font-medium leading-relaxed mb-2 text-emerald-300">
              {recognizedRecipient.confirmationMessage}
            </p>

            {recognizedRecipient.subtext && (
              <p className={`text-xs leading-relaxed max-w-xs mx-auto ${
                isDark ? 'text-slate-300' : 'text-slate-600'
              }`}>
                {recognizedRecipient.subtext}
              </p>
            )}
          </div>

          {/* Reset button */}
          <button
            type="button"
            onClick={handleReset}
            className={`w-full py-2.5 px-4 rounded-xl text-xs font-sans tracking-wide flex items-center justify-center gap-2 transition-all duration-200 border focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer ${
              isDark
                ? 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-300'
                : 'bg-white/80 hover:bg-white border-slate-300 text-slate-700'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Verify another username</span>
          </button>
        </div>
      )}
    </div>
  );
};
