import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Flower2, Gauge } from 'lucide-react';
import { FlowerType } from '../../config/recipients.ts';
import { FLOWER_LIST, FLOWERS } from '../../config/flowers.ts';
import { CarType, CAR_LIST, CARS } from '../../config/motorsport.ts';
import { AtmosphereMode } from '../canvas/InteractiveBotanicalStage.tsx';

interface AtmosphereSelectorProps {
  atmosphereMode?: AtmosphereMode;
  onSelectMode?: (mode: AtmosphereMode) => void;
  selectedFlower: FlowerType;
  onSelectFlower: (flower: FlowerType) => void;
  selectedCar?: CarType;
  onSelectCar?: (car: CarType) => void;
  isDark: boolean;
}

export const FlowerSelector: React.FC<AtmosphereSelectorProps> = ({
  atmosphereMode = 'botanical',
  onSelectMode,
  selectedFlower,
  onSelectFlower,
  selectedCar = 'open_wheel',
  onSelectCar,
  isDark,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const isBotanical = atmosphereMode === 'botanical';

  // Current item definitions
  const currentFlower = FLOWERS[selectedFlower] || FLOWERS.rose;
  const currentCar = CARS[selectedCar] || CARS.open_wheel;

  const currentName = isBotanical ? currentFlower.name : currentCar.name;
  const currentAccent = isBotanical
    ? (isDark ? currentFlower.palette.dark.primary : currentFlower.palette.light.primary)
    : (isDark ? currentCar.palette.dark.body : currentCar.palette.light.body);

  const activeList = isBotanical ? FLOWER_LIST : CAR_LIST;
  const currentId = isBotanical ? selectedFlower : selectedCar;

  const [activeIndex, setActiveIndex] = useState<number>(() =>
    activeList.findIndex((item) => item.id === currentId)
  );

  useEffect(() => {
    const idx = activeList.findIndex((item) => item.id === currentId);
    if (idx !== -1) setActiveIndex(idx);
  }, [currentId, atmosphereMode]);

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
        setActiveIndex((prev) => (prev + 1) % activeList.length);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + activeList.length) % activeList.length);
        break;
      case 'Home':
        e.preventDefault();
        setActiveIndex(0);
        break;
      case 'End':
        e.preventDefault();
        setActiveIndex(activeList.length - 1);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        const selected = activeList[activeIndex];
        if (selected) {
          if (isBotanical) {
            onSelectFlower(selected.id as FlowerType);
          } else if (onSelectCar) {
            onSelectCar(selected.id as CarType);
          }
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
      <label id="atmosphere-selector-label" className="sr-only">
        Select Visual Atmosphere and Design
      </label>

      {/* Trigger Pill */}
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls="atmosphere-selector-listbox"
        aria-activedescendant={isOpen ? `opt-${activeList[activeIndex]?.id}` : undefined}
        aria-labelledby="atmosphere-selector-label atmosphere-selector-button"
        id="atmosphere-selector-button"
        className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer backdrop-blur-md ${
          isDark
            ? 'bg-white/10 hover:bg-white/15 text-slate-100 border border-white/20 shadow-sm'
            : 'bg-white/60 hover:bg-white/80 text-slate-800 border border-slate-200/90 shadow-sm'
        }`}
      >
        <div
          className="w-3 h-3 rounded-full shadow-sm ring-1 ring-white/40 transition-colors duration-300"
          style={{ backgroundColor: currentAccent }}
        />
        {isBotanical ? (
          <Flower2 className="w-3.5 h-3.5 opacity-70" />
        ) : (
          <Gauge className="w-3.5 h-3.5 opacity-70" />
        )}
        <span className="font-serif tracking-wide">{currentName}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 opacity-60 transition-transform duration-300 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Screen Reader Live Announcement */}
      <div className="sr-only" aria-live="polite">
        {isOpen
          ? `${activeList[activeIndex]?.name} highlighted, ${activeIndex + 1} of ${activeList.length}. Use arrow keys to navigate, Enter to select.`
          : `Selected atmosphere: ${currentName}`}
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          id="atmosphere-selector-listbox"
          role="listbox"
          aria-labelledby="atmosphere-selector-label"
          aria-activedescendant={`opt-${activeList[activeIndex]?.id}`}
          tabIndex={-1}
          className={`absolute right-0 mt-2 w-72 origin-top-right rounded-2xl p-2 shadow-2xl backdrop-blur-2xl border z-50 transition-all duration-200 animate-fade-in ${
            isDark
              ? 'bg-obsidian-900/95 border-white/15 text-slate-100 shadow-black/80'
              : 'bg-white/95 border-slate-200 text-slate-900 shadow-slate-300/60'
          }`}
        >
          {/* Mode Switcher Tabs */}
          {onSelectMode && (
            <div className="flex items-center gap-1 p-1 mb-2 rounded-xl bg-black/20 border border-white/10">
              <button
                type="button"
                onClick={() => onSelectMode('botanical')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  isBotanical
                    ? isDark
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Flower2 className="w-3 h-3" />
                Botanical
              </button>
              <button
                type="button"
                onClick={() => onSelectMode('motorsport')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  !isBotanical
                    ? isDark
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      : 'bg-rose-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Gauge className="w-3 h-3" />
                Motorsport
              </button>
            </div>
          )}

          {/* Items List */}
          <div className="space-y-1 max-h-64 overflow-y-auto pr-1">
            {activeList.map((item, idx) => {
              const isSelected = item.id === currentId;
              const isHighlighted = idx === activeIndex;

              const itemAccent = isBotanical
                ? (isDark
                    ? (item as typeof FLOWER_LIST[0]).palette.dark.primary
                    : (item as typeof FLOWER_LIST[0]).palette.light.primary)
                : (isDark
                    ? (item as typeof CAR_LIST[0]).palette.dark.body
                    : (item as typeof CAR_LIST[0]).palette.light.body);

              const subText = isBotanical
                ? (item as typeof FLOWER_LIST[0]).symbolism
                : (item as typeof CAR_LIST[0]).tagline;

              return (
                <div
                  key={item.id}
                  role="option"
                  id={`opt-${item.id}`}
                  aria-selected={isSelected}
                  tabIndex={-1}
                  onClick={() => {
                    if (isBotanical) {
                      onSelectFlower(item.id as FlowerType);
                    } else if (onSelectCar) {
                      onSelectCar(item.id as CarType);
                    }
                    setIsOpen(false);
                    buttonRef.current?.focus();
                  }}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`flex items-center gap-3 px-3 py-2 rounded-xl cursor-pointer transition-colors duration-150 ${
                    isHighlighted
                      ? isDark
                        ? 'bg-white/10'
                        : 'bg-slate-100'
                      : ''
                  } ${isSelected ? 'font-semibold' : ''}`}
                >
                  <div
                    className="w-3.5 h-3.5 rounded-full ring-1 ring-white/30 flex-shrink-0"
                    style={{ backgroundColor: itemAccent }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-sm tracking-wide truncate">{item.name}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 truncate">{subText}</p>
                  </div>
                  {isSelected && (
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
