import React from 'react';
import { ArrowLeft, Shield, Lock, Trash2, EyeOff } from 'lucide-react';

interface PrivacyPolicyProps {
  onBack: () => void;
  isDark: boolean;
}

export const PrivacyPolicy: React.FC<PrivacyPolicyProps> = ({ onBack, isDark }) => {
  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-8 animate-fade-in text-left">
      <button
        onClick={onBack}
        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium mb-8 transition-colors ${
          isDark
            ? 'bg-white/10 hover:bg-white/15 text-slate-200 border border-white/15'
            : 'bg-black/5 hover:bg-black/10 text-slate-800 border border-slate-200'
        }`}
      >
        <ArrowLeft className="w-4 h-4" />
        Return to Sanctuary
      </button>

      <div
        className={`rounded-3xl p-6 sm:p-10 backdrop-blur-2xl border shadow-2xl ${
          isDark
            ? 'bg-obsidian-900/80 border-white/15 text-slate-200'
            : 'bg-white/80 border-slate-200/80 text-slate-800'
        }`}
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold tracking-wide">Privacy Policy</h1>
            <p className="text-xs text-slate-400">Effective Date: October 2026</p>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-slate-300 dark:text-slate-300 light:text-slate-700 mb-6">
          Celebria is designed as an intimate, respectful digital sanctuary for personalized milestone celebrations. Your memories, relationships, and photographs belong solely to you and your recipient.
        </p>

        <div className="space-y-6 text-xs sm:text-sm leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-semibold text-emerald-400 flex items-center gap-2">
              <Lock className="w-4 h-4" /> 1. Information We Collect & Why
            </h2>
            <p className="opacity-90">
              When creating a celebration gift, we collect only information voluntarily supplied by the creator:
            </p>
            <ul className="list-disc pl-5 space-y-1 opacity-80">
              <li><strong>Names:</strong> Recipient display name and sender display name.</li>
              <li><strong>Birthday (Optional):</strong> Day and month for greeting personalization. Birth year is strictly optional for milestone age calculations.</li>
              <li><strong>Celebration Messages & Notes:</strong> Personal greetings, memories, and selected interest tags.</li>
              <li><strong>Photographs & Captions:</strong> Images uploaded for the recipient gallery, along with captions and accessibility descriptions.</li>
            </ul>
            <p className="opacity-90">
              We never require telephone numbers, email addresses, residential locations, or government identification to send or open gifts.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-emerald-400 flex items-center gap-2">
              <EyeOff className="w-4 h-4" /> 2. Access Isolation & Zero Public Indexing
            </h2>
            <p className="opacity-90">
              Celebria enforces strict privacy and unguessable gift addressing:
            </p>
            <ul className="list-disc pl-5 space-y-1 opacity-80">
              <li><strong>Private Cryptographic Slugs:</strong> Gift usernames are generated with cryptographically random tokens (e.g. <code>kavya-8p2w9x</code>) that cannot be enumerated.</li>
              <li><strong>No Public Directories:</strong> We never display a directory of users or recipients. Incorrect username lookups return generic error notices without leaking valid candidates.</li>
              <li><strong>No Search Indexing:</strong> All celebration pages and recipient endpoints are tagged with <code>noindex, nofollow</code> to prevent indexing by web crawlers.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-emerald-400 flex items-center gap-2">
              <Trash2 className="w-4 h-4" /> 3. Creator Ownership & Deletion Rights
            </h2>
            <p className="opacity-90">
              Every gift is created with a unique, secret <strong>Management Key</strong> delivered exclusively to the creator. The receiver’s gift username only grants read-only access.
            </p>
            <p className="opacity-90">
              Creators can permanently delete their gift and all associated uploaded photographs at any time using their management key. Deletion is instantaneous and irrevocable.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-emerald-400">4. Photography & Security Protections</h2>
            <p className="opacity-90">
              Uploaded photographs undergo server-side validation including magic-byte file signature verification, metadata/EXIF stripping to protect location privacy, and dimension decoding limits.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-emerald-400">5. Compliance with India’s DPDP Act, 2023</h2>
            <p className="opacity-90">
              Under the Digital Personal Data Protection Act (DPDP Act), 2023 of India, you are recognized as a Data Principal:
            </p>
            <ul className="list-disc pl-5 space-y-1 opacity-80">
              <li><strong>Data Fiduciary:</strong> Dwij Kansagara, based in Rajkot, Gujarat, India.</li>
              <li><strong>Specified Purpose:</strong> Personal celebration gift presentation only. No commercial data aggregation or advertising profiling is conducted.</li>
              <li><strong>Right to Erasure:</strong> Gifts and photographs can be erased instantaneously by the creator using the private Management Key, or by contacting the Data Fiduciary.</li>
              <li><strong>Grievance Redressal:</strong> Any privacy questions or data requests may be directed to <a href="mailto:work.dwijkansagara@gmail.com" className="text-emerald-400 underline">work.dwijkansagara@gmail.com</a>. Grievances are reviewed and resolved promptly.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-emerald-400">6. Developer Contact & Business Details</h2>
            <p className="opacity-90">
              Celebria is crafted and maintained by <strong>Dwij Kansagara</strong>, Rajkot, Gujarat, India.<br />
              Public Work Email:{' '}
              <a href="mailto:work.dwijkansagara@gmail.com" className="text-emerald-400 underline">
                work.dwijkansagara@gmail.com
              </a>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
