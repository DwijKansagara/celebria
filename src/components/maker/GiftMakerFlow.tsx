import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Calendar,
  Upload,
  Trash2,
  MoveLeft,
  MoveRight,
  Check,
  Copy,
  Flower2,
  Gauge,
  Lock,
  AlertCircle,
} from 'lucide-react';
import { FlowerType } from '../../config/recipients.ts';
import { FLOWER_LIST } from '../../config/flowers.ts';
import { CarType, CAR_LIST } from '../../config/motorsport.ts';
import {
  MONTH_OPTIONS,
  validateBirthday,
  formatBirthdayDisplay,
} from '../../utils/dateValidation.ts';
import {
  GiftDraft,
  GiftPhoto,
  GiftTone,
  publishGift,
} from '../../services/giftService.ts';

interface GiftMakerFlowProps {
  onClose: () => void;
  isDark: boolean;
  onPreviewAtmosphere?: (mode: 'botanical' | 'motorsport', flower: FlowerType, car: CarType) => void;
}

const INTEREST_CHIPS = [
  'Formula 1',
  'Astronomy',
  'Architecture',
  'Fine Art',
  'Literature',
  'Botany',
  'Photography',
  'Travel',
  'Cinema',
  'Music & Vinyl',
  'Philosophy',
  'Culinary Arts',
  'Gaming',
];

const FLIRTY_PROMPTS = [
  '“Someone made this just for you.”',
  '“A little surprise. A lot of thought.”',
  '“Your name looks good on this surprise.”',
  '“Ready for your main-character moment?”',
];

const ACCENT_PRESETS = [
  { name: 'Emerald Sanctuary', color: '#10b981' },
  { name: 'Velvet Crimson', color: '#e11d48' },
  { name: 'Radiant Orchid', color: '#c084fc' },
  { name: 'Electric Sapphire', color: '#0284c7' },
  { name: 'Golden Amber', color: '#f59e0b' },
  { name: 'Sunset Coral', color: '#f97316' },
];

export const GiftMakerFlow: React.FC<GiftMakerFlowProps> = ({
  onClose,
  isDark,
  onPreviewAtmosphere,
}) => {
  const [step, setStep] = useState<number>(1);

  // Form State
  const [recipientName, setRecipientName] = useState('');
  const [birthDay, setBirthDay] = useState<number>(15);
  const [birthMonth, setBirthMonth] = useState<number>(10);
  const [birthYear, setBirthYear] = useState<string>('');
  const [senderName, setSenderName] = useState('');
  const [relationship, setRelationship] = useState('Partner');
  const [occasion, setOccasion] = useState('Birthday');

  const [tone, setTone] = useState<GiftTone>('flirty');
  const [greeting, setGreeting] = useState('Happy Birthday, gorgeous.');
  const [message, setMessage] = useState(
    'Every day with you is a celebration of its own. Here is a little world made just for you.'
  );
  const [notes, setNotes] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([
    'Astronomy',
    'Formula 1',
  ]);
  const [customInterest, setCustomInterest] = useState('');

  const [photos, setPhotos] = useState<GiftPhoto[]>([]);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const [atmosphereMode, setAtmosphereMode] = useState<'botanical' | 'motorsport'>('botanical');
  const [flowerType, setFlowerType] = useState<FlowerType>('orchid');
  const [carType, setCarType] = useState<CarType>('open_wheel');
  const [accentColor, setAccentColor] = useState('#c084fc');

  const [hasPermission, setHasPermission] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [publishSuccess, setPublishSuccess] = useState<{
    giftUsername: string;
    managementKey: string;
  } | null>(null);
  const [copiedUsername, setCopiedUsername] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Sync atmosphere to stage preview
  const updateAtmosphere = (
    mode: 'botanical' | 'motorsport',
    flw: FlowerType,
    car: CarType
  ) => {
    setAtmosphereMode(mode);
    setFlowerType(flw);
    setCarType(car);
    onPreviewAtmosphere?.(mode, flw, car);
  };

  // Birthday Validation
  const parsedYear = birthYear ? parseInt(birthYear, 10) : undefined;
  const bdayValidation = validateBirthday(birthDay, birthMonth, parsedYear);

  // Step 1 Validation
  const isStep1Valid = recipientName.trim().length >= 2 && senderName.trim().length >= 2 && bdayValidation.valid;

  // Step 2 Validation
  const isStep2Valid = greeting.trim().length >= 3 && message.trim().length >= 10;

  // Step 3 Photo Handlers
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhotoError(null);
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    if (photos.length + files.length > 6) {
      setPhotoError('You can upload a maximum of 6 photos per gift.');
      return;
    }

    files.forEach((file) => {
      // Validate file size (8MB max)
      if (file.size > 8 * 1024 * 1024) {
        setPhotoError(`"${file.name}" exceeds the 8MB limit.`);
        return;
      }

      // Validate file type
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        setPhotoError(`"${file.name}" is not a supported format (JPEG, PNG, WebP only).`);
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        setPhotos((prev) => [
          ...prev,
          {
            id: 'photo_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
            url: dataUrl,
            fileName: file.name,
            sizeBytes: file.size,
            caption: '',
            altText: '',
          },
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const movePhoto = (idx: number, direction: 'left' | 'right') => {
    const targetIdx = direction === 'left' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= photos.length) return;
    setPhotos((prev) => {
      const copy = [...prev];
      const temp = copy[idx];
      copy[idx] = copy[targetIdx];
      copy[targetIdx] = temp;
      return copy;
    });
  };

  const updatePhotoCaption = (id: string, caption: string, altText: string) => {
    setPhotos((prev) =>
      prev.map((p) => (p.id === id ? { ...p, caption, altText } : p))
    );
  };

  // Interest Chips Handlers
  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  };

  const addCustomInterest = () => {
    if (!customInterest.trim()) return;
    if (!selectedInterests.includes(customInterest.trim())) {
      setSelectedInterests((prev) => [...prev, customInterest.trim()]);
    }
    setCustomInterest('');
  };

  // Final Publish Handler
  const handlePublish = async () => {
    if (!hasPermission) {
      setFormError('Please confirm you have permission to share these photos.');
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    const draft: GiftDraft = {
      recipientName: recipientName.trim(),
      birthday: {
        day: birthDay,
        month: birthMonth,
        year: parsedYear,
      },
      senderName: senderName.trim(),
      relationship,
      occasion,
      tone,
      greeting: greeting.trim(),
      message: message.trim(),
      notes: notes.trim(),
      interests: selectedInterests,
      atmosphereMode,
      flowerType,
      carType,
      isDark,
      accentColor,
      photos,
    };

    try {
      const result = await publishGift(draft);
      if (result.success) {
        setPublishSuccess({
          giftUsername: result.giftUsername,
          managementKey: result.managementKey,
        });
      } else {
        setFormError(result.error || 'Failed to publish gift. Please try again.');
      }
    } catch {
      setFormError('Network or saving error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyToClipboard = (text: string, type: 'username' | 'key') => {
    navigator.clipboard.writeText(text);
    if (type === 'username') {
      setCopiedUsername(true);
      setTimeout(() => setCopiedUsername(false), 2500);
    } else {
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2500);
    }
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto px-4 py-6 animate-fade-in text-left">
      {/* Top Header Bar */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onClose}
          type="button"
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
            isDark
              ? 'bg-white/10 hover:bg-white/15 text-slate-300 border border-white/15'
              : 'bg-black/5 hover:bg-black/10 text-slate-700 border border-slate-200'
          }`}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Cancel & Exit
        </button>

        {/* Step Indicators */}
        {!publishSuccess && (
          <div className="flex items-center gap-1.5" aria-label={`Step ${step} of 5`}>
            {[1, 2, 3, 4, 5].map((s) => (
              <div
                key={s}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  s === step
                    ? 'w-6 bg-emerald-400'
                    : s < step
                      ? 'w-2 bg-emerald-400/60'
                      : 'w-2 bg-white/20'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Main Creation Card Container */}
      <div
        className={`rounded-3xl p-6 sm:p-8 backdrop-blur-2xl border shadow-2xl transition-all duration-500 ${
          isDark
            ? 'bg-obsidian-900/85 border-white/15 text-slate-100 shadow-black/80'
            : 'bg-white/90 border-slate-200/90 text-slate-900 shadow-slate-300/60'
        }`}
      >
        {/* ================================================================= */}
        {/* SUCCESS CONFIRMATION STATE */}
        {/* ================================================================= */}
        {publishSuccess ? (
          <div className="text-center py-6 animate-fade-in">
            <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <Sparkles className="w-8 h-8 animate-pulse" />
            </div>

            <h2 className="font-serif text-2xl sm:text-3xl font-semibold tracking-wide mb-2">
              Your gift is ready to unlock.
            </h2>
            <p className="text-sm text-slate-300 max-w-md mx-auto mb-8">
              Share this unique gift username privately with the person receiving your gift.
            </p>

            {/* Generated Gift Username Card */}
            <div
              className={`p-5 rounded-2xl border mb-6 text-left ${
                isDark ? 'bg-black/40 border-white/15' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs uppercase tracking-wider text-slate-400 font-mono">
                  Recipient Gift Username
                </span>
                <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                  Read-Only Access
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-lg sm:text-xl font-semibold text-emerald-400 tracking-wider select-all">
                  {publishSuccess.giftUsername}
                </span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(publishSuccess.giftUsername, 'username')}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-obsidian-950 text-xs font-semibold transition-colors"
                >
                  {copiedUsername ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy Username
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                The recipient simply enters this username into Celebria to unlock their celebration.
              </p>
            </div>

            {/* Secret Management Key Card */}
            <div
              className={`p-4 rounded-xl border mb-8 text-left ${
                isDark ? 'bg-obsidian-950/60 border-rose-500/20' : 'bg-rose-50/50 border-rose-200'
              }`}
            >
              <div className="flex items-center gap-2 mb-1 text-xs font-semibold text-rose-400">
                <Lock className="w-3.5 h-3.5" />
                <span>Your Private Creator Management Key</span>
              </div>
              <p className="text-[11px] text-slate-400 mb-2 leading-relaxed">
                Save this key privately. Only this key allows you to delete or revoke this gift. It is never shared with the recipient.
              </p>
              <div className="flex items-center justify-between gap-2">
                <code className="text-xs font-mono text-slate-300 truncate select-all">
                  {publishSuccess.managementKey}
                </code>
                <button
                  type="button"
                  onClick={() => copyToClipboard(publishSuccess.managementKey, 'key')}
                  className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-xs text-slate-200 transition-colors"
                >
                  {copiedKey ? 'Saved!' : 'Copy Key'}
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="px-8 py-3 rounded-full bg-emerald-500 hover:bg-emerald-600 text-obsidian-950 font-medium text-sm transition-all shadow-lg"
            >
              Return to Celebration Sanctuary
            </button>
          </div>
        ) : (
          <>
            {/* ============================================================= */}
            {/* STEP 1: WHO IS IT FOR? */}
            {/* ============================================================= */}
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl font-semibold tracking-wide">
                    Who is this celebration for?
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Start with your recipient’s details. We respect privacy and never ask for unnecessary personal contact data.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Recipient's Display Name */}
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Recipient’s display name *
                    </label>
                    <input
                      type="text"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="e.g. Kavya"
                      className={`w-full px-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-400 ${
                        isDark ? 'bg-black/30 border-white/15 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    />
                  </div>

                  {/* Sender's Display Name */}
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Your display name (Sender) *
                    </label>
                    <input
                      type="text"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="e.g. Dwij"
                      className={`w-full px-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-400 ${
                        isDark ? 'bg-black/30 border-white/15 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    />
                  </div>
                </div>

                {/* Recipient's Birthday Fields */}
                <div
                  className={`p-4 rounded-2xl border ${
                    isDark ? 'bg-black/20 border-white/10' : 'bg-slate-50/70 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-semibold tracking-wide">
                      Recipient’s birthday *
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mb-3">
                    Ask for day and month to personalize greetings. Birth year is optional (needed only if you want an age-specific milestone message).
                  </p>

                  <div className="grid grid-cols-3 gap-3">
                    {/* Day Selector */}
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Day (1-31)</label>
                      <input
                        type="number"
                        min={1}
                        max={31}
                        value={birthDay}
                        onChange={(e) => setBirthDay(parseInt(e.target.value, 10) || 1)}
                        className={`w-full px-3 py-2 rounded-lg text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-400 ${
                          isDark ? 'bg-black/40 border-white/15 text-white' : 'bg-white border-slate-200 text-slate-900'
                        }`}
                      />
                    </div>

                    {/* Month Selector */}
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Month</label>
                      <select
                        value={birthMonth}
                        onChange={(e) => setBirthMonth(parseInt(e.target.value, 10) || 1)}
                        className={`w-full px-3 py-2 rounded-lg text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-400 ${
                          isDark ? 'bg-black/40 border-white/15 text-white' : 'bg-white border-slate-200 text-slate-900'
                        }`}
                      >
                        {MONTH_OPTIONS.map((m) => (
                          <option key={m.value} value={m.value} className={isDark ? 'bg-obsidian-900' : 'bg-white'}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Optional Birth Year */}
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Year (Optional)</label>
                      <input
                        type="number"
                        placeholder="e.g. 1998"
                        min={1900}
                        max={new Date().getFullYear()}
                        value={birthYear}
                        onChange={(e) => setBirthYear(e.target.value)}
                        className={`w-full px-3 py-2 rounded-lg text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-400 ${
                          isDark ? 'bg-black/40 border-white/15 text-white' : 'bg-white border-slate-200 text-slate-900'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Validation Error Message */}
                  {!bdayValidation.valid && (
                    <p className="text-xs text-rose-400 mt-2 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                      {bdayValidation.error}
                    </p>
                  )}
                  {bdayValidation.valid && (
                    <p className="text-xs text-emerald-400/90 mt-2">
                      Formatted birthday: {formatBirthdayDisplay({ day: birthDay, month: birthMonth, year: parsedYear })}
                    </p>
                  )}
                </div>

                {/* Relationship & Occasion */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Relationship / Tone
                    </label>
                    <select
                      value={relationship}
                      onChange={(e) => setRelationship(e.target.value)}
                      className={`w-full px-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-400 ${
                        isDark ? 'bg-black/30 border-white/15 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    >
                      <option value="Partner" className={isDark ? 'bg-obsidian-900' : 'bg-white'}>Partner</option>
                      <option value="Soulmate" className={isDark ? 'bg-obsidian-900' : 'bg-white'}>Soulmate</option>
                      <option value="Best Friend" className={isDark ? 'bg-obsidian-900' : 'bg-white'}>Best Friend</option>
                      <option value="Sibling" className={isDark ? 'bg-obsidian-900' : 'bg-white'}>Sibling</option>
                      <option value="Family" className={isDark ? 'bg-obsidian-900' : 'bg-white'}>Family</option>
                      <option value="Colleague" className={isDark ? 'bg-obsidian-900' : 'bg-white'}>Colleague</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Occasion
                    </label>
                    <input
                      type="text"
                      value={occasion}
                      onChange={(e) => setOccasion(e.target.value)}
                      placeholder="e.g. Birthday"
                      className={`w-full px-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-400 ${
                        isDark ? 'bg-black/30 border-white/15 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================= */}
            {/* STEP 2: PERSONALIZE THE MESSAGE & COPY TONE */}
            {/* ============================================================= */}
            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl font-semibold tracking-wide">
                    Personalize your celebration message
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Write your own words. Choose an emotional tone that fits your relationship.
                  </p>
                </div>

                {/* Tone Selector */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2">
                    Message Tone
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(['sweet', 'playful', 'flirty', 'friendly'] as GiftTone[]).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTone(t)}
                        className={`py-2 px-3 rounded-xl text-xs font-medium capitalize border transition-all ${
                          tone === t
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                            : isDark
                              ? 'bg-black/20 border-white/10 text-slate-400 hover:text-white'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Flirty Copy Inspiration Pill */}
                <div
                  className={`p-3 rounded-xl border text-xs italic ${
                    isDark ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-300' : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  }`}
                >
                  <span className="font-medium not-italic mr-1.5">Inspiration:</span>
                  {FLIRTY_PROMPTS[tone === 'flirty' ? 2 : tone === 'playful' ? 3 : 0]}
                </div>

                {/* Main Greeting / Title */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Main Greeting / Title *
                  </label>
                  <input
                    type="text"
                    value={greeting}
                    onChange={(e) => setGreeting(e.target.value)}
                    placeholder="e.g. Happy Birthday to my favorite human."
                    className={`w-full px-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-400 ${
                      isDark ? 'bg-black/30 border-white/15 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                </div>

                {/* Birthday Message */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Personal Birthday Message *
                  </label>
                  <textarea
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your personal message here..."
                    className={`w-full px-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-400 ${
                      isDark ? 'bg-black/30 border-white/15 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                </div>

                {/* Optional Additional Memories / Notes */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Optional memories or notes
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Remembering our quiet mornings and coffee runs..."
                    className={`w-full px-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-400 ${
                      isDark ? 'bg-black/30 border-white/15 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                </div>

                {/* Recipient's Interests */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Recipient’s Interests & Passions
                  </label>
                  <div className="flex flex-wrap gap-1.5 mb-2.5">
                    {INTEREST_CHIPS.map((chip) => {
                      const isSel = selectedInterests.includes(chip);
                      return (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => toggleInterest(chip)}
                          className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                            isSel
                              ? 'bg-emerald-500 text-obsidian-950 font-semibold'
                              : isDark
                                ? 'bg-white/10 text-slate-300 hover:bg-white/20'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {chip}
                        </button>
                      );
                    })}
                  </div>

                  {/* Add Custom Tag */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={customInterest}
                      onChange={(e) => setCustomInterest(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomInterest())}
                      placeholder="Add custom interest tag..."
                      className={`flex-1 px-3 py-1.5 rounded-lg text-xs border focus:outline-none focus:ring-2 focus:ring-emerald-400 ${
                        isDark ? 'bg-black/30 border-white/15 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={addCustomInterest}
                      className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================= */}
            {/* STEP 3: ADD PHOTOS & CAPTIONS */}
            {/* ============================================================= */}
            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl font-semibold tracking-wide">
                    Add celebration photographs
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Upload up to 6 high-resolution photographs (JPEG, PNG, or WebP, up to 8MB each).
                    Private EXIF metadata is stripped automatically.
                  </p>
                </div>

                {/* Upload Button Box */}
                {photos.length < 6 && (
                  <label
                    className={`flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed cursor-pointer transition-colors ${
                      isDark
                        ? 'border-white/20 hover:border-emerald-400/60 bg-black/20 hover:bg-black/30'
                        : 'border-slate-300 hover:border-emerald-500 bg-slate-50/50 hover:bg-slate-50'
                    }`}
                  >
                    <Upload className="w-8 h-8 text-emerald-400 mb-2" />
                    <span className="text-xs font-semibold">Choose photos to upload</span>
                    <span className="text-[11px] text-slate-400 mt-0.5">
                      {photos.length}/6 photos selected
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                )}

                {photoError && (
                  <p className="text-xs text-rose-400 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {photoError}
                  </p>
                )}

                {/* Photos List Preview with Reordering & Captions */}
                <div className="space-y-3">
                  {photos.map((photo, idx) => (
                    <div
                      key={photo.id}
                      className={`flex flex-col sm:flex-row items-start sm:items-center gap-3 p-3 rounded-xl border ${
                        isDark ? 'bg-black/30 border-white/10' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <img
                        src={photo.url}
                        alt={photo.altText || 'Uploaded celebration memory'}
                        className="w-20 h-20 object-cover rounded-lg flex-shrink-0 border border-white/10"
                      />

                      <div className="flex-1 min-w-0 space-y-1.5 w-full">
                        <input
                          type="text"
                          value={photo.caption || ''}
                          onChange={(e) => updatePhotoCaption(photo.id, e.target.value, photo.altText || '')}
                          placeholder="Photo caption (e.g. Golden hour laughter)"
                          className={`w-full px-3 py-1.5 rounded-lg text-xs border focus:outline-none focus:ring-1 focus:ring-emerald-400 ${
                            isDark ? 'bg-black/40 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
                          }`}
                        />
                        <input
                          type="text"
                          value={photo.altText || ''}
                          onChange={(e) => updatePhotoCaption(photo.id, photo.caption || '', e.target.value)}
                          placeholder="Accessibility description (for screen readers)"
                          className={`w-full px-3 py-1.5 rounded-lg text-xs border focus:outline-none focus:ring-1 focus:ring-emerald-400 ${
                            isDark ? 'bg-black/40 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
                          }`}
                        />
                      </div>

                      {/* Controls: Reorder and Remove */}
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => movePhoto(idx, 'left')}
                          className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-30"
                          title="Move earlier"
                        >
                          <MoveLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === photos.length - 1}
                          onClick={() => movePhoto(idx, 'right')}
                          className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-30"
                          title="Move later"
                        >
                          <MoveRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removePhoto(photo.id)}
                          className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400"
                          title="Remove photo"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ============================================================= */}
            {/* STEP 4: CHOOSE THE ATMOSPHERE */}
            {/* ============================================================= */}
            {step === 4 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl font-semibold tracking-wide">
                    Choose the visual atmosphere
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Select between a sculptural Botanical flower or high-performance Motorsport racer.
                  </p>
                </div>

                {/* Preset Switcher */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => updateAtmosphere('botanical', flowerType, carType)}
                    className={`p-4 rounded-2xl border text-left transition-all ${
                      atmosphereMode === 'botanical'
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 ring-1 ring-emerald-400/40'
                        : isDark
                          ? 'bg-black/20 border-white/10 text-slate-400 hover:text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Flower2 className="w-6 h-6 mb-2 text-emerald-400" />
                    <div className="font-semibold text-sm">Botanical Preset</div>
                    <div className="text-[11px] text-slate-400">
                      Sculptural stippled blooms, connected stems and leaves
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => updateAtmosphere('motorsport', flowerType, carType)}
                    className={`p-4 rounded-2xl border text-left transition-all ${
                      atmosphereMode === 'motorsport'
                        ? 'bg-rose-500/20 border-rose-400 text-rose-300 ring-1 ring-rose-400/40'
                        : isDark
                          ? 'bg-black/20 border-white/10 text-slate-400 hover:text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Gauge className="w-6 h-6 mb-2 text-rose-400" />
                    <div className="font-semibold text-sm">Motorsport Preset</div>
                    <div className="text-[11px] text-slate-400">
                      F1 open-wheel, GT race cars, sports coupes, and hypercars
                    </div>
                  </button>
                </div>

                {/* Specific Model Options */}
                {atmosphereMode === 'botanical' ? (
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-2">
                      Select Botanical Species
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {FLOWER_LIST.map((flw) => (
                        <button
                          key={flw.id}
                          type="button"
                          onClick={() => updateAtmosphere('botanical', flw.id, carType)}
                          className={`p-3 rounded-xl border text-left transition-all ${
                            flowerType === flw.id
                              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                              : isDark
                                ? 'bg-black/20 border-white/10 text-slate-400 hover:text-white'
                                : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        >
                          <div className="font-serif text-sm font-semibold">{flw.name}</div>
                          <div className="text-[10px] text-slate-400 truncate">{flw.symbolism}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-2">
                      Select Motorsport Model
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {CAR_LIST.map((car) => (
                        <button
                          key={car.id}
                          type="button"
                          onClick={() => updateAtmosphere('motorsport', flowerType, car.id)}
                          className={`p-3 rounded-xl border text-left transition-all ${
                            carType === car.id
                              ? 'bg-rose-500/20 border-rose-400 text-rose-300'
                              : isDark
                                ? 'bg-black/20 border-white/10 text-slate-400 hover:text-white'
                                : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        >
                          <div className="font-serif text-sm font-semibold">{car.name}</div>
                          <div className="text-[10px] text-slate-400 truncate">{car.tagline}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Accent Colors */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2">
                    Luminous Accent Color
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {ACCENT_PRESETS.map((preset) => (
                      <button
                        key={preset.color}
                        type="button"
                        onClick={() => setAccentColor(preset.color)}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs border transition-all ${
                          accentColor === preset.color
                            ? 'bg-white/20 border-white text-white ring-1 ring-white/40'
                            : isDark
                              ? 'bg-black/20 border-white/10 text-slate-400'
                              : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        <div
                          className="w-3 h-3 rounded-full shadow-sm"
                          style={{ backgroundColor: preset.color }}
                        />
                        <span>{preset.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================= */}
            {/* STEP 5: PREVIEW AND PUBLISH */}
            {/* ============================================================= */}
            {step === 5 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl font-semibold tracking-wide">
                    Review and publish your gift
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Verify how your recipient will experience this celebration.
                  </p>
                </div>

                {/* Live Preview Box */}
                <div
                  className={`p-6 rounded-2xl border text-center relative overflow-hidden ${
                    isDark ? 'bg-black/40 border-white/15' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="inline-block px-3 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 mb-3">
                    {occasion} Celebration
                  </div>

                  <h3 className="font-serif text-2xl font-semibold tracking-wide mb-1">
                    {greeting}
                  </h3>

                  <p className="text-xs text-slate-400 mb-4">
                    For {recipientName} · {formatBirthdayDisplay({ day: birthDay, month: birthMonth, year: parsedYear })}
                  </p>

                  <p className="text-sm leading-relaxed text-slate-300 max-w-lg mx-auto mb-6">
                    {message}
                  </p>

                  {notes && (
                    <p className="text-xs italic text-slate-400 mb-6">
                      “{notes}”
                    </p>
                  )}

                  {/* Photo Thumbnails */}
                  {photos.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-w-md mx-auto mb-6">
                      {photos.map((p) => (
                        <div key={p.id} className="relative rounded-lg overflow-hidden border border-white/10 aspect-video">
                          <img src={p.url} alt={p.altText || 'Memory'} className="w-full h-full object-cover" />
                          {p.caption && (
                            <div className="absolute inset-x-0 bottom-0 p-1 bg-black/60 text-[9px] text-white truncate text-left">
                              {p.caption}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Interests */}
                  {selectedInterests.length > 0 && (
                    <div className="flex flex-wrap justify-center gap-1.5 mb-4">
                      {selectedInterests.map((chip) => (
                        <span
                          key={chip}
                          className="px-2.5 py-0.5 rounded-full text-[10px] bg-white/10 text-slate-300 border border-white/10"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="text-xs text-slate-400 italic">
                    With warmth from {senderName} ({relationship})
                  </div>
                </div>

                {/* Permission Confirmation */}
                <label className="flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer select-none bg-black/10 border-white/10">
                  <input
                    type="checkbox"
                    checked={hasPermission}
                    onChange={(e) => setHasPermission(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded text-emerald-500 focus:ring-emerald-400"
                  />
                  <span className="text-xs text-slate-300 leading-relaxed">
                    I confirm I have permission to share the photos and content included in this gift. I understand that anyone with the unique gift username will be able to view it.
                  </span>
                </label>

                {formError && (
                  <p className="text-xs text-rose-400 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {formError}
                  </p>
                )}
              </div>
            )}

            {/* Bottom Step Navigation Bar */}
            <div className="flex items-center justify-between mt-8 pt-4 border-t border-white/10">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => s - 1)}
                  className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium bg-white/10 hover:bg-white/15 text-slate-300 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>
              ) : (
                <div />
              )}

              {step < 5 ? (
                <button
                  type="button"
                  disabled={step === 1 ? !isStep1Valid : step === 2 ? !isStep2Valid : false}
                  onClick={() => setStep((s) => s + 1)}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-obsidian-950 transition-all shadow-md"
                >
                  Continue
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!hasPermission || isSubmitting}
                  onClick={handlePublish}
                  className="flex items-center gap-2 px-8 py-2.5 rounded-full text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-obsidian-950 transition-all shadow-lg"
                >
                  {isSubmitting ? 'Securing & Publishing...' : 'Publish & Generate Gift'}
                  <Sparkles className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
