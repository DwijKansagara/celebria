import React from 'react';
import { ArrowLeft, Cookie, ShieldCheck, Database } from 'lucide-react';

interface CookiePolicyProps {
  onBack: () => void;
  isDark: boolean;
}

export const CookiePolicy: React.FC<CookiePolicyProps> = ({ onBack, isDark }) => {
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
            <Cookie className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold tracking-wide">Cookie & Local Storage Policy</h1>
            <p className="text-xs text-slate-400">Effective Date: October 2026</p>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-slate-300 mb-6">
          Celebria is committed to minimal, transparent data retention. We prioritize client-side autonomy and do not use nonessential cookies, advertising beacons, or behavioural tracking scripts.
        </p>

        <div className="space-y-6 text-xs sm:text-sm leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-semibold text-emerald-400 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" /> 1. No Third-Party Tracking Cookies
            </h2>
            <p className="opacity-90">
              Celebria does not use third-party marketing, retargeting, cross-site trackers, or profiling cookies. We do not sell user data to data brokers or advertising networks.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-emerald-400 flex items-center gap-2">
              <Database className="w-4 h-4" /> 2. Essential Local Storage Usage
            </h2>
            <p className="opacity-90">
              We utilize browser <code>localStorage</code> solely for strictly necessary, privacy-preserving client preferences:
            </p>
            <ul className="list-disc pl-5 space-y-2 opacity-80">
              <li>
                <strong><code>celebria_theme</code>:</strong> Retains your selected color mode (<code>dark</code> or <code>light</code>) across sessions so the website does not cause visual strain when you navigate.
              </li>
              <li>
                <strong><code>celebria_offline_gifts</code>:</strong> Optional temporary local cache used only if offline fallback mode is engaged in the browser when server connectivity is unavailable.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-emerald-400">3. Clearing Your Preferences</h2>
            <p className="opacity-90">
              You can clear or disable Local Storage at any time via your browser settings without impacting the fundamental ability to view celebration gifts.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-emerald-400">4. Developer Contact</h2>
            <p className="opacity-90">
              For inquiries regarding storage practices, contact Dwij Kansagara (Rajkot, Gujarat) at{' '}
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
