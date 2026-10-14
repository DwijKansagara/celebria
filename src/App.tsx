import React, { useState, useEffect, useCallback } from 'react';
import { FlowerType } from './config/recipients';
import { InteractiveBotanicalStage } from './components/canvas/InteractiveBotanicalStage';
import { Navbar } from './components/ui/Navbar';
import { EntryCard } from './components/ui/EntryCard';
import { Footer } from './components/ui/Footer';
import { StorageNoticeModal } from './components/ui/StorageNoticeModal';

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

  // Selected botanical flower (default: 'rose')
  const [selectedFlower, setSelectedFlower] = useState<FlowerType>('rose');

  // Storage notice modal visibility
  const [isStorageModalOpen, setIsStorageModalOpen] = useState<boolean>(false);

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

  // Toggle theme handler
  const handleToggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('celebria_theme', next ? 'dark' : 'light');
      } catch {
        // Ignore localStorage write failures in private/restricted mode
      }
      return next;
    });
  };

  return (
    <div className={`relative min-h-screen flex flex-col justify-between overflow-x-hidden transition-colors duration-700 ${
      isDark ? 'bg-obsidian-950 text-slate-100' : 'bg-alabaster-50 text-slate-800'
    }`}>
      {/* 1. Interactive Botanical WebGL / Shader Stage (Background Layer) */}
      <InteractiveBotanicalStage
        flowerType={selectedFlower}
        isDark={isDark}
        reducedMotion={reducedMotion}
        pointer={pointer}
      />

      {/* 2. Top Header Navigation */}
      <Navbar
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
        selectedFlower={selectedFlower}
        onSelectFlower={setSelectedFlower}
      />

      {/* 3. Main Center Entry Card Area */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <EntryCard
          isDark={isDark}
          selectedFlower={selectedFlower}
          onSelectFlower={setSelectedFlower}
          reducedMotion={reducedMotion}
        />
      </main>

      {/* 4. Accessible Footer */}
      <Footer
        isDark={isDark}
        onOpenStorageNotice={() => setIsStorageModalOpen(true)}
      />

      {/* 5. Local Storage & Privacy Notice Modal */}
      <StorageNoticeModal
        isOpen={isStorageModalOpen}
        onClose={() => setIsStorageModalOpen(false)}
        isDark={isDark}
      />
    </div>
  );
};
