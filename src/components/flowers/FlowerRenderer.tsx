import React from 'react';
import { FlowerType } from '../../config/recipients';
import { FLOWERS } from '../../config/flowers';
import { RoseIllustration } from './RoseIllustration';
import { LilyIllustration } from './LilyIllustration';
import { SunflowerIllustration } from './SunflowerIllustration';
import { TulipIllustration } from './TulipIllustration';
import { OrchidIllustration } from './OrchidIllustration';
import { PeonyIllustration } from './PeonyIllustration';

interface FlowerRendererProps {
  flowerType: FlowerType;
  isDark: boolean;
  className?: string;
}

export const FlowerRenderer: React.FC<FlowerRendererProps> = ({ flowerType, isDark, className }) => {
  const definition = FLOWERS[flowerType] || FLOWERS.rose;
  const palette = isDark ? definition.palette.dark : definition.palette.light;

  switch (flowerType) {
    case 'rose':
      return <RoseIllustration palette={palette} isDark={isDark} className={className} />;
    case 'lily':
      return <LilyIllustration palette={palette} isDark={isDark} className={className} />;
    case 'sunflower':
      return <SunflowerIllustration palette={palette} isDark={isDark} className={className} />;
    case 'tulip':
      return <TulipIllustration palette={palette} isDark={isDark} className={className} />;
    case 'orchid':
      return <OrchidIllustration palette={palette} isDark={isDark} className={className} />;
    case 'peony':
      return <PeonyIllustration palette={palette} isDark={isDark} className={className} />;
    default:
      return <RoseIllustration palette={palette} isDark={isDark} className={className} />;
  }
};
