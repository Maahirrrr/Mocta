import React from 'react';
import { Link } from '../lib/router';
import { SubPageNav } from '../components/SubPageNav';
import { ProcessPricingSection } from '../components/ProcessPricingSection';

const ROADMAP = [
  {
    stage: 'MVP (Live Browser Preview)',
    status: 'Available today',
    detail:
      'Interactive dialectical workbench with real LLM reasoning via BYO session API key or CHAT_PROXY_URL, strict 3-way classification, survival verification, and sample preview.',
  },
  {
    stage: 'Version 2 · Blindspot Sheet & Portable Briefs',
    status: 'Included in current preview',
    detail:
      'Live changing Blindspot Sheet (exposed assumptions, missing proof, pending counters), consent-gated local Anti-Reset Memory, and Letterbloom End Convo 8-part Markdown export.',
  },
  {
    stage: 'Version 3 · Fine-Tuned Backend LLM + Multi-Provider Vault',
    status: 'In active development',
    detail:
      'Dedicated fine-tuned dialectical model behind a secure backend proxy so API keys never reside on public clients, plus encrypted user-approved cross-session memory.',
  },
  {
    stage: 'Version 4 · Pitch Deck & Memo Stress-Testing',
    status: 'Planned',
    detail:
      'Upload founder decks, investment memos, or product specs to generate structured skeptic audits and falsification checklists before meetings.',
  },
  {
    stage: 'Version 5 · Team Debate Rooms & Research Mode',
    status: 'Planned',
    detail:
      'Shared dialectical spaces where co-founders and research teams inspect competing hypotheses together under logged assumptions.',
  },
];

export const PricingRoadmapPage: React.FC = () => {
  return (
    <>
      <SubPageNav />
      <div className="sheet-pad pt-12 pb-4 text-[#f7f6f2]">
        <p className="text-[14px] text-[#2b8bf2] font-medium mb-2">
          BUSINESS MODEL &amp; BUILD STAGES
        </p>
        <h1 className="font-serif-editorial text-[clamp(30px,4.2vw,58px)] leading-[1.0] tracking-[-0.03em] text-[#f7f6f2] max-w-[16ch] mb-4">
          Honest pricing hypotheses and build roadmap
        </h1>
        <p className="text-[16.5px] text-[#a3a29a] max-w-[56ch]">
          The browser prototype and portable prompt generator run free today. Hosted plans below represent India-market test tiers planned alongside fine-tuned backend deployment.
        </p>
      </div>

      <ProcessPricingSection />

      <section className="rounded-lg sheet-pad py-[clamp(48px,6vw,84px)] border-t border-[#2d2d2a] text-[#f7f6f2]">
        <h2 className="font-serif-editorial text-[clamp(28px,3.2vw,44px)] mb-6">
          Transparent 5-stage development roadmap
        </h2>

        <div className="rounded-lg border-t border-[#2d2d2a]">
          {ROADMAP.map((item) => (
            <div
              key={item.stage}
              className="rounded-xl py-5 border-b border-[#2d2d2a] grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
            >
              <div className="md:col-span-4">
                <span className="text-[16px] font-medium text-[#f7f6f2] block">
                  {item.stage}
                </span>
                <span className="text-[14px] text-[#2b8bf2] font-medium">
                  {item.status}
                </span>
              </div>
              <p className="md:col-span-8 text-[15px] text-[#a3a29a] leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-xl mt-10 p-6 border border-[#2d2d2a] bg-[#1a1a18] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-[15px] text-[#a3a29a] max-w-[56ch]">
            Security note: In production releases, provider API keys and fine-tuned model inference will be routed exclusively via a secure backend service—never exposed in frontend JavaScript bundles.
          </p>
          <Link
            to="/compliance"
            className="rounded-lg shrink-0 min-h-[44px] inline-flex items-center bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] px-5 py-2.5 text-[14.5px] font-medium transition-colors"
          >
            Inspect AI Governance -&gt;
          </Link>
        </div>
      </section>
    </>
  );
};
