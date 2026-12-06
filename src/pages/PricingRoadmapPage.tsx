import React from 'react';
import { Link } from '../lib/router';
import { SubPageNav } from '../components/SubPageNav';
import { ProcessPricingSection } from '../components/ProcessPricingSection';

const PUBLIC_ROADMAP = [
  {
    horizon: 'Now',
    title: 'Dialectical Engine, Pre-mortem & Portable Export',
    items: [
      'Intent-aware Stage A conversation (no awkward jargon on greetings or basic questions) + Stage B Blindspot Sheet & 48-hour test.',
      'Crisis safety check before model calls with verified India helplines (112 and Tele-MANAS 14416).',
      'Four lenses: First-Principles, Steelman, Behavioral, and Pre-mortem, in 1-on-1 or single-call Council mode.',
      'End Convo handoff tailored for Generic, ChatGPT, Claude, Cursor, or Gemini + PNG Share Card and JSON export.',
    ],
  },
  {
    horizon: 'Next',
    title: 'Hosted Pro Tier & Pitch Stress-Test Reports',
    items: [
      'Higher daily limits on hosted inference (~₹299/mo Pro, student ₹149–₹199/mo planned) with zero BYO key setup.',
      'One-off Pitch Stress-Test Reports (₹499–₹999) for decks and pre-seed memos before demo day.',
      'Opt-in encrypted cross-session pattern memory so recurring founder blindspots surface faster.',
    ],
  },
  {
    horizon: 'Later',
    title: 'Cohort Rooms, Team Audits & BrowserRouter SEO',
    items: [
      'Shared incubator & college cohort critique rooms where teams test competing hypotheses.',
      'Migration from hash URLs to BrowserRouter clean paths for deep-linked guides and shared cards.',
    ],
  },
];

export const PricingRoadmapPage: React.FC = () => {
  return (
    <>
      <SubPageNav />
      <div className="sheet-pad pt-12 pb-4 text-[#f7f6f2]">
        <p className="text-[13px] uppercase tracking-[0.08em] text-[#2b8bf2] font-medium mb-2">
          PRICING &amp; PUBLIC ROADMAP
        </p>
        <h1 className="font-serif-editorial text-[clamp(30px,4.2vw,58px)] leading-[1.0] tracking-[-0.03em] text-[#f7f6f2] max-w-[16ch] mb-4">
          Simple India pricing and an honest build list
        </h1>
        <p className="text-[16.5px] text-[#a3a29a] max-w-[58ch]">
          Use Mocta free in your browser today with zero login. Paid tiers fund inference and written pre-pitch reviews once demand is proven.
        </p>
      </div>

      <ProcessPricingSection />

      <section className="sheet-pad py-[clamp(48px,6vw,84px)] border-t border-[#2d2d2a] text-[#f7f6f2]">
        <div className="mb-8 space-y-2">
          <h2 className="font-serif-editorial text-[clamp(28px,3.2vw,44px)]">
            Now / Next / Later Roadmap
          </h2>
          <p className="text-[15px] text-[#a3a29a]">
            We measure activation and exports, never your messages.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PUBLIC_ROADMAP.map((col) => (
            <div
              key={col.horizon}
              className="rounded-xl border border-[#2d2d2a] bg-[#1a1a18] p-6 space-y-4"
            >
              <div>
                <span className="inline-block px-2.5 py-0.5 text-[12px] font-mono uppercase tracking-[0.06em] border border-[#2b8bf2]/50 bg-[#2b8bf2]/10 text-[#2b8bf2] mb-2">
                  {col.horizon}
                </span>
                <h3 className="text-[17px] font-medium text-[#f7f6f2]">{col.title}</h3>
              </div>
              <ul className="space-y-2.5 text-[14px] text-[#a3a29a] leading-relaxed list-disc pl-4">
                {col.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="rounded-xl mt-10 p-6 border border-[#2d2d2a] bg-[#1a1a18] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-[15px] text-[#a3a29a] max-w-[56ch]">
            Security note: Provider API keys entered in BYO mode stay strictly in session storage on your device. Hosted free turns route statelessly via our Cloudflare Worker proxy.
          </p>
          <Link
            to="/compliance"
            className="rounded-lg shrink-0 min-h-[44px] inline-flex items-center bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] px-5 py-2.5 text-[14.5px] font-medium transition-colors"
          >
            Inspect AI Safety -&gt;
          </Link>
        </div>
      </section>
    </>
  );
};
