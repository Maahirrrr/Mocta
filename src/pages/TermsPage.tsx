import React from 'react';
import { Link } from '../lib/router';
import { SubPageNav } from '../components/SubPageNav';
import { LegalDraftBanner } from '../components/LegalDraftBanner';

export const LEGAL_DRAFT = true;

export const TermsPage: React.FC = () => {
  return (
    <>
      <SubPageNav />
      <article className="sheet-pad py-[clamp(48px,6vw,88px)] text-[#f7f6f2] max-w-[820px]">
        <p className="text-[13px] uppercase tracking-[0.08em] text-[#2b8bf2] font-medium mb-3">
          SERVICE CONDITIONS · INDIA · DRAFT
        </p>
        <h1 className="font-serif-editorial text-[clamp(30px,4vw,54px)] leading-[1.0] tracking-[-0.03em] mb-6">
          Terms of Use
        </h1>

        <LegalDraftBanner version="v0.9 Draft" lastUpdated="December 2026" />

        <div className="rounded-xl divide-y divide-[#2d2d2a] border-t border-b border-[#2d2d2a] text-[15.5px]">
          <section className="py-6 space-y-2">
            <h2 className="text-[18px] font-medium text-[#f7f6f2]">1. Nature of the Service &amp; AI Character Disclosure</h2>
            <p className="text-[#a3a29a] leading-relaxed">
              Mocta is operated by <code className="text-[#f7f6f2]">[PLACEHOLDER: Legal Entity Name, India]</code> as an interactive critical-thinking and premise-testing tool. All dialogue personas (Socrates, Seneca, Chanakya, or user-created characters) are fallible AI software outputs that can make factual or logical errors.
            </p>
          </section>

          <section className="py-6 space-y-2">
            <h2 className="text-[18px] font-medium text-[#f7f6f2]">2. No Professional Advice</h2>
            <p className="text-[#a3a29a] leading-relaxed">
              Outputs from Mocta, including Blindspot Sheets and 48-hour test suggestions, do <strong className="text-[#f7f6f2]">not</strong> constitute licensed legal, financial, tax, medical, psychological, or investment advice. Verify high-stakes decisions with qualified professionals before acting.
            </p>
          </section>

          <section className="py-6 space-y-2">
            <h2 className="text-[18px] font-medium text-[#f7f6f2]">3. Your Inputs, Exports &amp; BYO API Keys</h2>
            <p className="text-[#a3a29a] leading-relaxed">
              You retain ownership of your prompts, uploaded notes, and exported Markdown/JSON/PNG handoffs. When using your own API key, you are solely responsible for provider billing, quotas, and acceptable-use policies with your chosen model provider (OpenRouter, Groq, Google, OpenAI, or Anthropic).
            </p>
          </section>

          <section className="py-6 space-y-2">
            <h2 className="text-[18px] font-medium text-[#f7f6f2]">4. Acceptable Use &amp; Safety Boundaries</h2>
            <p className="text-[#a3a29a] leading-relaxed">
              You agree not to automate abuse against hosted proxy rate limits, bypass crisis safeguards, or deploy Mocta inside high-risk regulated automated decisions without human oversight. Open-source components follow the repository license.
            </p>
          </section>

          <section className="py-6 space-y-2">
            <h2 className="text-[18px] font-medium text-[#f7f6f2]">5. Governing Law &amp; Venue</h2>
            <p className="text-[#a3a29a] leading-relaxed">
              These draft terms are governed by the laws of the Republic of India, with exclusive jurisdiction in the courts of{' '}
              <code className="text-[#f7f6f2]">[PLACEHOLDER: City, State, India]</code>. Contact:{' '}
              <a href="mailto:hello@mocta.in" className="text-[#f7f6f2] underline">
                hello@mocta.in
              </a>
              .
            </p>
          </section>
        </div>

        <div className="mt-8 flex flex-wrap gap-4 text-[14.5px]">
          <Link to="/privacy" className="text-[#2b8bf2] hover:underline">
            &lt;- Privacy Policy
          </Link>
          <Link to="/refund" className="text-[#a3a29a] hover:text-[#f7f6f2]">
            Refund Policy -&gt;
          </Link>
          <Link to="/" className="text-[#a3a29a] hover:text-[#f7f6f2]">
            Return to overview -&gt;
          </Link>
        </div>
      </article>
    </>
  );
};
