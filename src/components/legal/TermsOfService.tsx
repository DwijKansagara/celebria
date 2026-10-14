import React from 'react';
import { ArrowLeft, FileText, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';

interface TermsOfServiceProps {
  onBack: () => void;
  isDark: boolean;
}

export const TermsOfService: React.FC<TermsOfServiceProps> = ({ onBack, isDark }) => {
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
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold tracking-wide">Terms of Service</h1>
            <p className="text-xs text-slate-400">Effective Date: October 2026</p>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-slate-300 mb-6">
          Welcome to Celebria. By creating, uploading content to, or viewing gifts on Celebria, you agree to these Terms of Service.
        </p>

        <div className="space-y-6 text-xs sm:text-sm leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-semibold text-emerald-400 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> 1. User Content & Permission
            </h2>
            <p className="opacity-90">
              When you upload photographs, greetings, or memories to Celebria, you represent and warrant that:
            </p>
            <ul className="list-disc pl-5 space-y-1 opacity-80">
              <li>You have all necessary rights, licenses, and permissions from all individuals appearing in the photographs and text to share this content.</li>
              <li>Your content does not infringe upon any third-party copyright, trademark, privacy, or publicity rights.</li>
              <li>You are creating a genuine personal celebration gift for a friend, partner, family member, or colleague.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-emerald-400 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> 2. Prohibited Conduct
            </h2>
            <p className="opacity-90">
              Celebria is an intimate celebration platform. The following are strictly prohibited:
            </p>
            <ul className="list-disc pl-5 space-y-1 opacity-80">
              <li>Uploading explicit, harassing, defamatory, non-consensual, or malicious materials.</li>
              <li>Attempting to brute-force, enumerate, or scrape private gift usernames.</li>
              <li>Uploading files disguised as images that contain executable scripts or malicious payloads.</li>
              <li>Impersonating another person with malicious intent.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-emerald-400 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" /> 3. Gift Access & Sharing
            </h2>
            <p className="opacity-90">
              Possession of a gift username allows viewing of that gift’s contents. You are responsible for sharing gift usernames only through private channels with your intended recipient.
            </p>
            <p className="opacity-90">
              Receivers cannot modify or delete gifts. The creator retains management control via their private management key.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-emerald-400">4. Disclaimers & Availability</h2>
            <p className="opacity-90">
              Celebria is provided as-is without warranties of any kind. While we implement strict security and storage measures, we encourage creators to maintain local backup copies of uploaded photographs.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-emerald-400">5. Governing Law & Jurisdiction</h2>
            <p className="opacity-90">
              These Terms shall be governed by and construed in accordance with the laws of India. Any disputes arising hereunder shall be subject to the exclusive jurisdiction of the competent courts in Rajkot, Gujarat, India.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-emerald-400">6. Developer Contact & Attribution</h2>
            <p className="opacity-90">
              Celebria is operated and developed by <strong>Dwij Kansagara</strong>, Rajkot, Gujarat, India.<br />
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
