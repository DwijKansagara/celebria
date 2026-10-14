import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Heart,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { PublishedGift } from '../../services/giftService.ts';
import { formatBirthdayDisplay } from '../../utils/dateValidation.ts';

interface GiftReceiverViewProps {
  gift: PublishedGift;
  onBack: () => void;
  isDark: boolean;
}

export const GiftReceiverView: React.FC<GiftReceiverViewProps> = ({
  gift,
  onBack,
  isDark,
}) => {
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);

  const formattedBirthday = gift.birthday
    ? formatBirthdayDisplay(gift.birthday)
    : null;

  return (
    <div className="relative w-full max-w-2xl mx-auto px-4 py-6 animate-fade-in text-center">
      {/* Return Button */}
      <div className="flex justify-start mb-6">
        <button
          onClick={onBack}
          type="button"
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-all ${
            isDark
              ? 'bg-white/10 hover:bg-white/15 text-slate-200 border border-white/20'
              : 'bg-black/5 hover:bg-black/10 text-slate-800 border border-slate-200'
          }`}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Return to Sanctuary
        </button>
      </div>

      {/* Main Frosted Glass Celebration Card */}
      <div
        className={`rounded-3xl p-6 sm:p-10 backdrop-blur-2xl border shadow-2xl transition-all duration-500 ${
          isDark
            ? 'bg-obsidian-900/80 border-white/15 text-slate-100 shadow-black/80'
            : 'bg-white/85 border-slate-200/90 text-slate-900 shadow-slate-300/60'
        }`}
      >
        {/* Birthday Occasion Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 mb-4">
          <Calendar className="w-3.5 h-3.5" />
          <span>{gift.occasion || 'Milestone'} Celebration</span>
        </div>

        {/* Personalized Main Greeting */}
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-wide mb-2">
          {gift.greeting || `Welcome, ${gift.recipientName}.`}
        </h1>

        {/* Birthday and Recipient Subtitle */}
        {formattedBirthday && (
          <p className="text-sm font-serif italic text-emerald-400 mb-6">
            For {gift.recipientName} · {formattedBirthday}
          </p>
        )}

        {/* Personal Message */}
        <div className="max-w-lg mx-auto text-sm sm:text-base leading-relaxed text-slate-200 dark:text-slate-200 light:text-slate-800 mb-6 font-sans">
          {gift.message}
        </div>

        {/* Optional Memories or Personal Notes */}
        {gift.notes && (
          <div
            className={`p-4 rounded-2xl border mb-6 text-xs sm:text-sm italic leading-relaxed ${
              isDark
                ? 'bg-white/5 border-white/10 text-slate-300'
                : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            “{gift.notes}”
          </div>
        )}

        {/* Uploaded Photographs Gallery */}
        {gift.photos && gift.photos.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xs uppercase tracking-wider text-slate-400 font-mono mb-3">
              Moments & Memories
            </h2>

            <div
              className={`grid gap-3 ${
                gift.photos.length === 1
                  ? 'grid-cols-1 max-w-sm mx-auto'
                  : gift.photos.length === 2
                    ? 'grid-cols-2'
                    : 'grid-cols-2 sm:grid-cols-3'
              }`}
            >
              {gift.photos.map((photo, idx) => (
                <button
                  key={photo.id || idx}
                  type="button"
                  onClick={() => setSelectedPhotoIndex(idx)}
                  className="group relative rounded-xl overflow-hidden border border-white/10 aspect-video sm:aspect-square bg-black/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
                >
                  <img
                    src={photo.url}
                    alt={photo.altText || `Celebration photo ${idx + 1}`}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {photo.caption && (
                    <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/80 via-black/40 to-transparent text-[11px] text-white text-left truncate">
                      {photo.caption}
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Recipient Interests */}
        {gift.interests && gift.interests.length > 0 && (
          <div className="mb-8">
            <div className="flex flex-wrap justify-center gap-1.5">
              {gift.interests.map((interest) => (
                <span
                  key={interest}
                  className="px-3 py-1 rounded-full text-xs font-medium bg-white/10 border border-white/10 text-slate-300"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Sender Signature */}
        <div className="pt-6 border-t border-white/10">
          <div className="flex items-center justify-center gap-2 text-sm font-serif">
            <Heart className="w-4 h-4 text-emerald-400 fill-emerald-400/20" />
            <span>With warmth from <strong>{gift.senderName}</strong></span>
            {gift.relationship && (
              <span className="text-xs text-slate-400 italic">({gift.relationship})</span>
            )}
          </div>
        </div>
      </div>

      {/* Accessible Photo Lightbox Modal */}
      {selectedPhotoIndex !== null && gift.photos && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo Lightbox"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in"
          onClick={() => setSelectedPhotoIndex(null)}
        >
          <div
            className="relative max-w-3xl w-full max-h-[90vh] flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setSelectedPhotoIndex(null)}
              className="absolute top-2 right-2 p-2 rounded-full bg-black/60 text-white hover:bg-black/80 z-10"
              aria-label="Close photo preview"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Photo Image */}
            <img
              src={gift.photos[selectedPhotoIndex].url}
              alt={gift.photos[selectedPhotoIndex].altText || 'Expanded memory photo'}
              className="max-h-[75vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl border border-white/10"
            />

            {/* Caption & Counter */}
            <div className="mt-3 text-center text-white">
              {gift.photos[selectedPhotoIndex].caption && (
                <p className="text-sm font-medium">{gift.photos[selectedPhotoIndex].caption}</p>
              )}
              <p className="text-xs text-slate-400 mt-1">
                {selectedPhotoIndex + 1} of {gift.photos.length}
              </p>
            </div>

            {/* Navigation Arrows */}
            {gift.photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedPhotoIndex((prev) =>
                      prev !== null ? (prev - 1 + gift.photos.length) % gift.photos.length : 0
                    )
                  }
                  className="absolute left-2 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 text-white hover:bg-black/80"
                  aria-label="Previous photo"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedPhotoIndex((prev) =>
                      prev !== null ? (prev + 1) % gift.photos.length : 0
                    )
                  }
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 text-white hover:bg-black/80"
                  aria-label="Next photo"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
