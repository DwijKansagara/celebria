import React from 'react';
import { ArrowLeft, RefreshCw, CheckCircle2 } from 'lucide-react';

interface RefundPolicyProps {
  onBack: () => void;
  isDark: boolean;
}

export const RefundPolicy: React.FC<RefundPolicyProps> = ({ onBack, isDark }) => {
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
            <RefreshCw className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold tracking-wide">Refund Policy</h1>
            <p className="text-xs text-slate-400">Effective Date: October 2026</p>
          </div>
        </div>

        <div className="space-y-6 text-xs sm:text-sm leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-semibold text-emerald-400 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> 1. Free Digital Platform
            </h2>
            <p className="opacity-90">
              Celebria is provided completely free of charge as a non-commercial digital celebration craft. There are no paid subscriptions, premium unlocks, transactional fees, or monetization gates required to create or view gifts.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-emerald-400">2. No Paid Products Sold</h2>
            <p className="opacity-90">
              Because no paid products, digital goods, or physical merchandise are offered or sold on Celebria, no monetary payments are collected from users. Consequently, refund requests, chargebacks, and payment disputes are not applicable.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-emerald-400">3. Content Revocation & Deletion</h2>
            <p className="opacity-90">
              While monetary refunds do not exist, gift creators retain 100% control over their uploaded content. If you are unsatisfied with a gift or wish to withdraw it, you can instantly and permanently delete the gift and all associated photographs using your private Creator Management Key.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-emerald-400">4. Contact & Inquiries</h2>
            <p className="opacity-90">
              If you have any questions regarding this policy, please reach out to Dwij Kansagara (Rajkot, Gujarat) at{' '}
              <a href="mailto:work.dwijkansagara@gmail.com" className="text-emerald-400 underline">
                work.dwijkansagara@gmail.com
              </a>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
