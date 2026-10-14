import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Flower2 } from 'lucide-react';
import { FlowerType } from '../../config/recipients';
import { FLOWER_LIST, FLOWERS } from '../../config/flowers';

interface FlowerSelectorProps {
  selectedFlower: FlowerType;
  onSelectFlower: (flower: FlowerType) => void;
  isDark: boolean;
}

export const FlowerSelector: React.FC<FlowerSelectorProps> = ({
  selectedFlower,
  onSelectFlower,
  isDark,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(() =>
    FLOWER_LIST.findIndex((f) => f.id === selectedFlower)
  );
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const currentDef = FLOWERS[selectedFlower] || FLOWERS.rose;
  const currentPalette = isDark ? currentDef.palette.dark : currentDef.palette.light;

  // Sync active index when selection changes externally
  useEffect(() => {
    const idx = FLOWER_LIST.findIndex((f) => f.id === selectedFlower);
    if (idx !== -1) setActiveIndex(idx);
  }, [selectedFlower]);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % FLOWER_LIST.length);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + FLOWER_LIST.length) % FLOWER_LIST.length);
        break;
      case 'Home':
        e.preventDefault();
        setActiveIndex(0);
        break;
      case 'End':
        e.preventDefault();
        setActiveIndex(FLOWER_LIST.length - 1);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (FLOWER_LIST[activeIndex]) {
          onSelectFlower(FLOWER_LIST[activeIndex].id);
          setIsOpen(false);
          buttonRef.current?.focus();
        }
        break;
      case 'Escape':
        e.preventDefault();
        setIsOpen(false);
        buttonRef.current?.focus();
        break;
      case 'Tab':
        setIsOpen(false);
        break;
    }
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef} onKeyDown={handleKeyDown}>
      <label id="flower-selector-label" className="sr-only">
        Select Botanical Flower Atmosphere
      </label>

      {/* Selector Trigger Button */}
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-labelledby="flower-selector-label flower-selector-button"
        id="flower-selector-button"
        className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
          isDark
            ? 'bg-slate-900/60 hover:bg-slate-800/80 text-slate-200 border border-white/10 shadow-sm'
            : 'bg-white/70 hover:bg-white text-slate-800 border border-slate-200/80 shadow-sm'
        }`}
      >
        <div
          className="w-3.5 h-3.5 rounded-full shadow-sm ring-2 ring-white/20 transition-colors duration-300"
          style={{ backgroundColor: currentPalette.primary }}
        />
        <Flower2 className="w-4 h-4 opacity-75" />
        <span className="font-serif tracking-wide">{currentDef.name}</span>
        <ChevronDown
          className={`w-4 h-4 opacity-60 transition-transform duration-300 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Accessible Listbox Dropdown */}
      {isOpen && (
        <div
          role="listbox"
          aria-labelledby="flower-selector-label"
          tabIndex={-1}
          className={`absolute right-0 mt-2 w-72 origin-top-right rounded-2xl p-1.5 shadow-2xl backdrop-blur-xl border z-50 transition-all duration-200 animate-fade-in ${
            isDark
              ? 'bg-slate-900/90 border-white/15 text-slate-100 shadow-black/60'
              : 'bg-white/95 border-slate-200 text-slate-900 shadow-slate-300/40'
          }`}
        >
          <div className="px-3 py-1.5 text-xs font-mono uppercase tracking-wider text-slate-400">
            Botanical Specimens
          </div>

          {FLOWER_LIST.map((flower, idx) => {
            const isSelected = flower.id === selectedFlower;
            const isHighlighted = idx === activeIndex;
            const flowerPalette = isDark ? flower.palette.dark : flower.palette.light;

            return (
              <div
                key={flower.id}
                role="option"
                id={`flower-opt-${flower.id}`}
                aria-selected={isSelected}
                onClick={() => {
                  onSelectFlower(flower.id);
                  setIsOpen(false);
                  buttonRef.current?.focus();
                }}
                onMouseEnter={() => setActiveIndex(idx)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-colors duration-150 ${
                  isHighlighted
                    ? isDark
                      ? 'bg-white/10'
                      : 'bg-slate-100'
                    : ''
                } ${isSelected ? 'font-semibold' : ''}`}
              >
                <div
                  className="w-4 h-4 rounded-full ring-2 ring-white/30 flex-shrink-0"
                  style={{ backgroundColor: flowerPalette.primary }}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-sm tracking-wide">{flower.name}</span>
                    <span className="text-[11px] font-mono opacity-60 italic truncate ml-2">
                      {flower.scientificName}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate leading-tight">
                    {flower.symbolism}
                  </p>
                </div>
                {isSelected && (
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
