import React from 'react';
import { Link } from '../lib/router';
import { SubPageNav } from '../components/SubPageNav';
import { LegalDraftBanner } from '../components/LegalDraftBanner';

export const LEGAL_DRAFT = true;

export const CompliancePage: React.FC = () => {
  return (
    <>
      <SubPageNav />
      <div className="sheet-pad py-[clamp(48px,6vw,88px)] text-[#f7f6f2]">
        <div className="max-w-[820px] mb-12">
          <p className="text-[14px] text-[#2b8bf2] font-medium mb-3">
            REGULATORY TRANSPARENCY · MODEL CARD &amp; GOVERNANCE
          </p>
          <h1 className="font-serif-editorial text-[clamp(30px,4.4vw,58px)] leading-[0.98] tracking-[-0.03em] mb-5">
            EU AI Act &amp; India AI Governance Compliance
          </h1>
          <p className="text-[17px] text-[#a3a29a] leading-relaxed">
            MOCTA is engineered to meet transparency, labeling, and consent obligations under Regulation (EU) 2024/1689 (EU AI Act) and India’s Information Technology Act, 2000, IT Rules (Synthetically Generated Information / SGI framing), MeitY AI Governance Guidelines (Seven Sutras), and the Digital Personal Data Protection Act, 2023 (DPDPA).
          </p>
        </div>

        <LegalDraftBanner version="v0.9 Draft" lastUpdated="December 2026" />

        {/* Section 1: EU AI Act */}
        <section className="rounded-xl mb-12 border border-[#2d2d2a] bg-[#1a1a18] p-6 md:p-8">
          <h2 className="font-serif-editorial text-[30px] text-[#f7f6f2] mb-4">
            1. EU AI Act — Regulation (EU) 2024/1689
          </h2>

          <div className="divide-y divide-[#2d2d2a] text-[15px]">
            <div className="py-4 grid grid-cols-1 md:grid-cols-12 gap-4">
              <strong className="md:col-span-4 text-[#f7f6f2] font-medium">
                Risk Classification
              </strong>
              <p className="md:col-span-8 text-[#a3a29a]">
                <span className="text-[#f7f6f2]">Limited-Risk Interactive AI System (Article 50).</span>{' '}
                MOCTA is a dialectical critical-thinking tool for self-guided premise examination. It is <strong className="text-[#f7f6f2]">not</strong> intended, certified, or permitted for Annex III high-risk workflows (creditworthiness scoring, employment candidate screening, biometric categorization, educational grading, or clinical mental-health triage).
              </p>
            </div>

            <div className="py-4 grid grid-cols-1 md:grid-cols-12 gap-4">
              <strong className="md:col-span-4 text-[#f7f6f2] font-medium">
                Article 50(1) · Upfront Disclosure
              </strong>
              <p className="md:col-span-8 text-[#a3a29a]">
                Users are informed prominently above the chat workspace and inside assistant turn metadata before interaction begins that they are engaging with an automated dialectical AI system, not a human strategist or therapist.
              </p>
            </div>

            <div className="py-4 grid grid-cols-1 md:grid-cols-12 gap-4">
              <strong className="md:col-span-4 text-[#f7f6f2] font-medium">
                Article 50(2) · Synthetic Output Marking
              </strong>
              <p className="md:col-span-8 text-[#a3a29a]">
                Every generated brief exported via <strong className="text-[#f7f6f2]">End Convo</strong> embeds an explicit machine-readable and human-visible provenance block (<code className="text-[#f7f6f2]"># MOCTA PORTABLE INTELLIGENCE HANDOFF [AI-GENERATED BRIEF]</code>) specifying generation source (browser deterministic engine vs voluntary BYO API model).
              </p>
            </div>

            <div className="py-4 grid grid-cols-1 md:grid-cols-12 gap-4">
              <strong className="md:col-span-4 text-[#f7f6f2] font-medium">
                Article 50(5) · Accessibility &amp; Clarity
              </strong>
              <p className="md:col-span-8 text-[#a3a29a]">
                Disclosures use plain high-contrast typography on matte charcoal surfaces, full ARIA labels, semantic landmark headings, keyboard focus rings, and support for <code className="text-[#f7f6f2]">prefers-reduced-motion: reduce</code>.
              </p>
            </div>
          </div>
        </section>

        {/* Section 2: India AI Framework */}
        <section className="rounded-xl mb-12 border border-[#2d2d2a] bg-[#1a1a18] p-6 md:p-8">
          <h2 className="font-serif-editorial text-[30px] text-[#f7f6f2] mb-4">
            2. India AI Governance, IT Rules &amp; DPDPA 2023
          </h2>

          <div className="divide-y divide-[#2d2d2a] text-[15px]">
            <div className="py-4 grid grid-cols-1 md:grid-cols-12 gap-4">
              <strong className="md:col-span-4 text-[#f7f6f2] font-medium">
                MeitY Advisories · Fallibility Notice
              </strong>
              <p className="md:col-span-8 text-[#a3a29a]">
                All outputs—including future hosted fine-tuned LLM completions—are clearly flagged upfront as fallible algorithmic prompts subject to error or incomplete context. Humans retain final decision responsibility at every step.
              </p>
            </div>

            <div className="py-4 grid grid-cols-1 md:grid-cols-12 gap-4">
              <strong className="md:col-span-4 text-[#f7f6f2] font-medium">
                IT Rules · Synthetic Info (SGI) Labeling
              </strong>
              <p className="md:col-span-8 text-[#a3a29a]">
                AI responses inside MOCTA never impersonate real individuals or events. Assistant messages are labeled <code className="text-[#f7f6f2]">MOCTA AI</code> per turn, and downloadable Markdown handoffs retain explicit synthetic provenance markers.
              </p>
            </div>

            <div className="py-4 grid grid-cols-1 md:grid-cols-12 gap-4">
              <strong className="md:col-span-4 text-[#f7f6f2] font-medium">
                DPDPA 2023 · Consent &amp; Data Minimization
              </strong>
              <p className="md:col-span-8 text-[#a3a29a]">
                <strong className="text-[#f7f6f2]">Anti-Reset Memory is OFF by default.</strong> Pattern summaries are written to browser <code className="text-[#f7f6f2]">localStorage</code> only after explicit opt-in and can be erased instantly with one click. Zero hidden analytics trackers or ad cookies operate in this release.
              </p>
            </div>

            <div className="py-4 grid grid-cols-1 md:grid-cols-12 gap-4">
              <strong className="md:col-span-4 text-[#f7f6f2] font-medium">
                MeitY Seven Sutras Alignment
              </strong>
              <p className="md:col-span-8 text-[#a3a29a]">
                <em>Understandable by Design:</em> Every critique uses three explainable tags (<strong className="text-[#f7f6f2]">Logical flaw</strong>, <strong className="text-[#f7f6f2]">Evidence gap</strong>, <strong className="text-[#f7f6f2]">Cognitive bias — non-clinical observation</strong>) or confirms when a thesis survives examination. <em>Accountability &amp; Grievance Contact:</em>{' '}
                <a href="mailto:hello@mocta.in" className="text-[#2b8bf2] underline">
                  hello@mocta.in
                </a>
                .
              </p>
            </div>
          </div>
        </section>

        {/* Honest Model Architecture Disclosure */}
        <section className="rounded-xl border border-[#2d2d2a] bg-[#171716] p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="max-w-[58ch]">
            <h2 className="font-serif-editorial text-[26px] text-[#f7f6f2] mb-2">
              Current Technical Disclosure (Honesty Guarantee)
            </h2>
            <p className="text-[14.5px] text-[#a3a29a] leading-relaxed">
              Live AI turns on this static release route via our stateless Cloudflare Worker proxy (`VITE_CHAT_PROXY_URL`) or your voluntary BYO API key stored strictly in browser <code className="text-[#f7f6f2]">sessionStorage</code>. Every user prompt runs through a client-side crisis check (providing India 112 and Tele-MANAS 14416 support before model inference) and identifies assistant personas clearly as fallible AI characters.
            </p>
          </div>
          <Link
            to="/privacy"
            className="rounded-lg shrink-0 border border-[#2d2d2a] bg-[#1a1a18] hover:border-[#2b8bf2] px-5 py-3 text-[14px] font-medium text-[#f7f6f2] transition-colors"
          >
            Read Privacy Policy -&gt;
          </Link>
        </section>
      </div>
    </>
  );
};
