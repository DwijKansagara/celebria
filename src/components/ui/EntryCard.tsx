import React, { useState } from 'react';
import { ArrowRight, Sparkles, AlertCircle, RotateCcw } from 'lucide-react';
import { RecipientProfile, resolveRecipient } from '../../config/recipients';
import { FlowerType } from '../../config/recipients';
import { FLOWERS } from '../../config/flowers';
import { PublishedGift, getGiftByUsername } from '../../services/giftService.ts';

interface EntryCardProps {
  isDark: boolean;
  selectedFlower: FlowerType;
  onSelectFlower?: (flower: FlowerType) => void;
  reducedMotion: boolean;
  onSuccessStateChange?: (isSuccess: boolean) => void;
  onOpenGift?: (gift: PublishedGift) => void;
}

export const EntryCard: React.FC<EntryCardProps> = ({
  isDark,
  selectedFlower,
  onSelectFlower: _onSelectFlower,
  reducedMotion,
  onSuccessStateChange,
  onOpenGift,
}) => {
  const [usernameInput, setUsernameInput] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState<boolean>(false);
  const [recognizedRecipient, setRecognizedRecipient] = useState<RecipientProfile | null>(null);

  const flowerDef = FLOWERS[selectedFlower] || FLOWERS.rose;
  const palette = isDark ? flowerDef.palette.dark : flowerDef.palette.light;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = usernameInput.trim();
    if (!trimmed) return;

    // 1. Look up published gifts by unique username
    try {
      const gift = await getGiftByUsername(trimmed);
      if (gift) {
        setErrorMessage(null);
        onSuccessStateChange?.(true);
        if (onOpenGift) {
          onOpenGift(gift);
          return;
        }
      }
    } catch {
      // Fallback to static registry
    }

    // 2. Check static demonstration registry (Kavya)
    const recipient = resolveRecipient(trimmed);

    if (recipient) {
      setErrorMessage(null);
      setRecognizedRecipient(recipient);
      onSuccessStateChange?.(true);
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
    onSuccessStateChange?.(false);
  };

  return (
    <div
      className={`relative w-full max-w-sm sm:max-w-md mx-auto flex flex-col items-center justify-center text-center transition-all duration-500 ${
        isShaking ? 'animate-shake' : ''
      }`}
    >
      {!recognizedRecipient ? (
        <div className="w-full flex flex-col items-center">
          {/* Delicate Italic Editorial Serif Title */}
          <h1 className="font-serif italic text-2xl sm:text-3xl lg:text-4xl font-light tracking-wide mb-2 sm:mb-3">
            For a special celebration
          </h1>

          <p
            className={`text-xs sm:text-sm font-sans tracking-wide max-w-xs sm:max-w-sm mx-auto leading-relaxed mb-6 sm:mb-8 transition-colors duration-300 ${
              isDark ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            Enter your username to unlock your celebration.
          </p>

          {/* Unified Floating Glass Pill Bar */}
          <form onSubmit={handleSubmit} className="w-full flex flex-col items-center" noValidate>
            <div
              className={`relative w-full flex items-center p-1.5 sm:p-2 rounded-full transition-all duration-300 ${
                errorMessage
                  ? 'ring-2 ring-rose-500/70'
                  : 'focus-within:ring-1 focus-within:ring-white/40'
              }`}
              style={{
                background: isDark ? 'rgba(15, 18, 25, 0.45)' : 'rgba(255, 255, 255, 0.55)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                border: isDark
                  ? '1px solid rgba(255, 255, 255, 0.18)'
                  : '1px solid rgba(255, 255, 255, 0.85)',
                boxShadow: isDark
                  ? `0 16px 36px -8px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.15), 0 0 25px -8px ${palette.glow}`
                  : `0 16px 36px -8px rgba(100, 116, 139, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 0 20px -8px ${palette.glow}`,
              }}
            >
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
                placeholder="Enter your username..."
                aria-label="Enter your username"
                aria-invalid={errorMessage ? 'true' : 'false'}
                aria-describedby={errorMessage ? 'username-error' : undefined}
                className={`flex-1 min-w-0 bg-transparent pl-4 sm:pl-5 pr-2 py-2 sm:py-2.5 text-xs sm:text-sm font-sans tracking-wide outline-none transition-colors ${
                  isDark
                    ? 'text-slate-100 placeholder:text-slate-400'
                    : 'text-slate-900 placeholder:text-slate-500'
                }`}
              />

              <button
                type="submit"
                aria-label="Enter celebration"
                className={`relative group flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-medium tracking-wide transition-all duration-300 cursor-pointer overflow-hidden ${
                  isDark
                    ? 'bg-white/15 hover:bg-white/25 text-white border border-white/25 hover:border-white/50 shadow-sm hover:shadow-[0_0_20px_rgba(255,255,255,0.25)]'
                    : 'bg-slate-900/85 hover:bg-slate-900 text-white border border-slate-700/50 shadow-md hover:shadow-lg'
                }`}
              >
                <span className="relative z-10 flex items-center gap-1.5">
                  <span>Enter</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </button>
            </div>

            {/* Accessible Inline Error Announcement */}
            {errorMessage && (
              <div
                id="username-error"
                role="alert"
                className="flex items-center justify-center gap-1.5 mt-3 text-xs text-rose-400 dark:text-rose-300 animate-slide-up"
              >
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}
          </form>
        </div>
      ) : (
        /* Recognized Recipient Celebration State */
        <div
          className="w-full max-w-sm sm:max-w-md mx-auto p-6 sm:p-8 rounded-3xl transition-all duration-500 animate-fade-in text-center"
          style={{
            background: isDark ? 'rgba(15, 18, 25, 0.45)' : 'rgba(255, 255, 255, 0.55)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.2)' : '1px solid rgba(255, 255, 255, 0.9)',
            boxShadow: isDark
              ? `0 20px 45px -10px rgba(0, 0, 0, 0.5), 0 0 30px -5px ${palette.glow}`
              : `0 20px 45px -10px rgba(100, 116, 139, 0.18), 0 0 25px -5px ${palette.glow}`,
          }}
          role="region"
          aria-live="polite"
        >
          <div
            className={`w-12 h-12 rounded-full mx-auto mb-4 flex items-center justify-center border transition-all duration-300 ${
              isDark
                ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
                : 'bg-emerald-50 border-emerald-300 text-emerald-600 shadow-sm'
            }`}
          >
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>

          <h2 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight mb-2">
            {recognizedRecipient.welcomeHeadline || `Welcome, ${recognizedRecipient.displayName}.`}
          </h2>

          <p
            className={`text-sm sm:text-base font-sans leading-relaxed mb-6 ${
              isDark ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            {recognizedRecipient.confirmationMessage || 'Your birthday surprise is coming soon.'}
          </p>

          <button
            type="button"
            onClick={handleReset}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium tracking-wide transition-all duration-300 cursor-pointer ${
              isDark
                ? 'bg-white/10 hover:bg-white/15 text-slate-200 border border-white/20 hover:border-white/35'
                : 'bg-white/80 hover:bg-white text-slate-700 border border-slate-300 shadow-sm'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Return</span>
          </button>
        </div>
      )}
    </div>
  );
};
