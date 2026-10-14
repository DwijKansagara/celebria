import React, { useState, useEffect, useCallback } from 'react';
import { FlowerType } from './config/recipients.ts';
import { CarType } from './config/motorsport.ts';
import { InteractiveBotanicalStage, AtmosphereMode } from './components/canvas/InteractiveBotanicalStage.tsx';
import { Navbar } from './components/ui/Navbar.tsx';
import { EntryCard } from './components/ui/EntryCard.tsx';
import { ModeOptions, PortalMode } from './components/ui/ModeOptions.tsx';
import { GiftMakerFlow } from './components/maker/GiftMakerFlow.tsx';
import { GiftReceiverView } from './components/receiver/GiftReceiverView.tsx';
import { PrivacyPolicy } from './components/legal/PrivacyPolicy.tsx';
import { TermsOfService } from './components/legal/TermsOfService.tsx';
import { CookiePolicy } from './components/legal/CookiePolicy.tsx';
import { RefundPolicy } from './components/legal/RefundPolicy.tsx';
import { NotFoundView } from './components/legal/NotFoundView.tsx';
import { PublishedGift, getGiftByUsername } from './services/giftService.ts';

type AppView = 'entry' | 'make' | 'receiver' | 'privacy' | 'terms' | 'cookies' | 'refund' | 'not_found';

export const App: React.FC = () => {
  // Theme state: default to device theme unless saved preference exists
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('celebria_theme');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return true;
    }
  });

  // Reduced motion preference
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    try {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      return false;
    }
  });

  // Pointer parallax coordinates (-1 to 1)
  const [pointer, setPointer] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Atmosphere preferences
  const [atmosphereMode, setAtmosphereMode] = useState<AtmosphereMode>('botanical');
  const [selectedFlower, setSelectedFlower] = useState<FlowerType>('rose');
  const [selectedCar, setSelectedCar] = useState<CarType>('open_wheel');

  // Application View state
  const [currentView, setCurrentView] = useState<AppView>('entry');
  const [activeGift, setActiveGift] = useState<PublishedGift | null>(null);

  // Success confirmation state for botanical shimmer
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  // Sync theme with HTML document class & theme-color meta tag
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }

    const meta = document.getElementById('theme-color-meta');
    if (meta) {
      meta.setAttribute('content', isDark ? '#080a0c' : '#faf9f6');
    }
  }, [isDark]);

  // Listen for reduced motion preference changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Pointer movement listener for gentle parallax (native cursor preserved)
  const handlePointerMove = useCallback((e: MouseEvent) => {
    if (reducedMotion) return;
    const x = (e.clientX / window.innerWidth) * 2 - 1;
    const y = -(e.clientY / window.innerHeight) * 2 + 1;
    setPointer({ x, y });
  }, [reducedMotion]);

  useEffect(() => {
    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('mousemove', handlePointerMove);
  }, [handlePointerMove]);

  // URL & Route Handling
  const handleRouteChange = useCallback(async () => {
    const pathname = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();
    const searchParams = new URLSearchParams(window.location.search);
    const giftParam = searchParams.get('gift');

    if (pathname === '/privacy') {
      setCurrentView('privacy');
      document.title = 'Privacy Policy · Celebria';
    } else if (pathname === '/terms') {
      setCurrentView('terms');
      document.title = 'Terms of Service · Celebria';
    } else if (pathname === '/cookies') {
      setCurrentView('cookies');
      document.title = 'Cookie Policy · Celebria';
    } else if (pathname === '/refund') {
      setCurrentView('refund');
      document.title = 'Refund Policy · Celebria';
    } else if (giftParam) {
      const gift = await getGiftByUsername(giftParam);
      if (gift) {
        setActiveGift(gift);
        setCurrentView('receiver');
        setAtmosphereMode(gift.atmosphereMode || 'botanical');
        if (gift.flowerType) setSelectedFlower(gift.flowerType);
        if (gift.carType) setSelectedCar(gift.carType);
        document.title = `${gift.recipientName}'s Celebration · Celebria`;
      } else {
        setCurrentView('not_found');
      }
    } else if (pathname === '/' || pathname === '') {
      if (hash === '#make') {
        setCurrentView('make');
        document.title = 'Make a Gift · Celebria';
      } else {
        setCurrentView('entry');
        document.title = 'Celebria · Digital Celebration Experience';
      }
    } else {
      // Nonexistent URL path
      setCurrentView('not_found');
      document.title = '404 - Sanctuary Not Found · Celebria';
    }
  }, []);

  useEffect(() => {
    handleRouteChange();
    window.addEventListener('popstate', handleRouteChange);
    return () => window.removeEventListener('popstate', handleRouteChange);
  }, [handleRouteChange]);

  const navigateTo = (view: AppView, path = '/') => {
    setCurrentView(view);
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    if (view === 'entry') {
      document.title = 'Celebria · Digital Celebration Experience';
      setActiveGift(null);
      setIsSuccess(false);
    } else if (view === 'privacy') {
      document.title = 'Privacy Policy · Celebria';
    } else if (view === 'terms') {
      document.title = 'Terms of Service · Celebria';
    } else if (view === 'cookies') {
      document.title = 'Cookie Policy · Celebria';
    } else if (view === 'refund') {
      document.title = 'Refund Policy · Celebria';
    } else if (view === 'make') {
      document.title = 'Make a Gift · Celebria';
    }
  };

  // Toggle theme handler
  const handleToggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('celebria_theme', next ? 'dark' : 'light');
      } catch {}
      return next;
    });
  };

  // Open specific gift handler
  const handleOpenGift = (gift: PublishedGift) => {
    setActiveGift(gift);
    if (gift.atmosphereMode) {
      setAtmosphereMode(gift.atmosphereMode);
    }
    // Do not clobber user's selected flower with Orchid or any override
    if (gift.atmosphereMode === 'motorsport' && gift.carType) {
      setSelectedCar(gift.carType);
    }
    setCurrentView('receiver');
    document.title = `${gift.recipientName}'s Celebration · Celebria`;
  };

  return (
    <div
      className={`relative min-h-screen flex flex-col justify-between overflow-x-hidden transition-colors duration-700 ${
        isDark ? 'bg-obsidian-950 text-slate-100' : 'bg-alabaster-50 text-slate-800'
      }`}
    >
      {/* 1. Stippled Point-Cloud Stage (Botanical or Motorsport Sculpture) */}
      <InteractiveBotanicalStage
        atmosphereMode={atmosphereMode}
        flowerType={selectedFlower}
        carType={selectedCar}
        isDark={isDark}
        reducedMotion={reducedMotion}
        pointer={pointer}
        isSuccess={isSuccess}
      />

      {/* 2. Top Header Navigation: Celebria Brand + Flower/Car Selector + Theme Toggle */}
      <Navbar
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
        atmosphereMode={atmosphereMode}
        onSelectMode={setAtmosphereMode}
        selectedFlower={selectedFlower}
        onSelectFlower={setSelectedFlower}
        selectedCar={selectedCar}
        onSelectCar={setSelectedCar}
        onLogoClick={() => navigateTo('entry', '/')}
      />

      {/* 3. Main Dynamic Content Stage */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-6 sm:py-10">
        {/* VIEW: 404 NOT FOUND */}
        {currentView === 'not_found' && (
          <NotFoundView onBack={() => navigateTo('entry', '/')} isDark={isDark} />
        )}

        {/* VIEW: PRIVACY POLICY */}
        {currentView === 'privacy' && (
          <PrivacyPolicy onBack={() => navigateTo('entry', '/')} isDark={isDark} />
        )}

        {/* VIEW: TERMS OF SERVICE */}
        {currentView === 'terms' && (
          <TermsOfService onBack={() => navigateTo('entry', '/')} isDark={isDark} />
        )}

        {/* VIEW: COOKIE & STORAGE POLICY */}
        {currentView === 'cookies' && (
          <CookiePolicy onBack={() => navigateTo('entry', '/')} isDark={isDark} />
        )}

        {/* VIEW: REFUND POLICY */}
        {currentView === 'refund' && (
          <RefundPolicy onBack={() => navigateTo('entry', '/')} isDark={isDark} />
        )}

        {/* VIEW: RECEIVER CELEBRATION VIEW */}
        {currentView === 'receiver' && activeGift && (
          <GiftReceiverView
            gift={activeGift}
            onBack={() => navigateTo('entry', '/')}
            isDark={isDark}
          />
        )}

        {/* VIEW: STEP-BY-STEP GIFT MAKER FLOW */}
        {currentView === 'make' && (
          <GiftMakerFlow
            isDark={isDark}
            onClose={() => navigateTo('entry', '/')}
            onPreviewAtmosphere={(mode, flw, car) => {
              setAtmosphereMode(mode);
              setSelectedFlower(flw);
              setSelectedCar(car);
            }}
          />
        )}

        {/* VIEW: DEFAULT ENTRY (RECEIVE A GIFT + MAKE A GIFT OPTIONS) */}
        {currentView === 'entry' && (
          <div className="w-full flex flex-col items-center">
            {/* Preserved Floating Glass Pill Entry Card */}
            <EntryCard
              isDark={isDark}
              selectedFlower={selectedFlower}
              onSelectFlower={setSelectedFlower}
              reducedMotion={reducedMotion}
              onSuccessStateChange={setIsSuccess}
              onOpenGift={handleOpenGift}
            />

            {/* Two Clear Options: Receive a Gift & Make a Gift */}
            <ModeOptions
              currentMode="receive"
              onSelectMode={(mode: PortalMode) => {
                if (mode === 'make') {
                  navigateTo('make', '#make');
                } else {
                  navigateTo('entry', '/');
                }
              }}
              isDark={isDark}
            />
          </div>
        )}
      </main>

      {/* 4. Delicate Privacy & Legal Footer */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-4 py-4 text-center text-xs text-slate-400">
        <div className="flex items-center justify-center gap-3 sm:gap-4 flex-wrap">
          <span>Celebria © 2026 by Dwij Kansagara · Rajkot, Gujarat</span>
          <span className="opacity-40">·</span>
          <button
            type="button"
            onClick={() => navigateTo('privacy', '/privacy')}
            className="hover:text-emerald-400 transition-colors cursor-pointer"
          >
            Privacy Policy
          </button>
          <span className="opacity-40">·</span>
          <button
            type="button"
            onClick={() => navigateTo('terms', '/terms')}
            className="hover:text-emerald-400 transition-colors cursor-pointer"
          >
            Terms of Service
          </button>
          <span className="opacity-40">·</span>
          <button
            type="button"
            onClick={() => navigateTo('cookies', '/cookies')}
            className="hover:text-emerald-400 transition-colors cursor-pointer"
          >
            Cookie Policy
          </button>
          <span className="opacity-40">·</span>
          <button
            type="button"
            onClick={() => navigateTo('refund', '/refund')}
            className="hover:text-emerald-400 transition-colors cursor-pointer"
          >
            Refund Policy
          </button>
        </div>
      </footer>
    </div>
  );
};
