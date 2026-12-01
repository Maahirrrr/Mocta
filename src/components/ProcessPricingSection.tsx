import React, { useState } from 'react';
import { Link } from '../lib/router';
import { ArrowUpRight } from 'lucide-react';

interface LaunchPlan {
  id: 'free' | 'solo' | 'founder' | 'studio';
  name: string;
  price: string;
  cadence: string;
  features: string;
  status: string;
}

const PLANS: LaunchPlan[] = [
  {
    id: 'free',
    name: 'Free Preview',
    price: '₹0',
    cadence: 'always free locally',
    features: 'Browser dialectical debates and full End Convo portable prompt exports',
    status: 'Live in browser now',
  },
  {
    id: 'solo',
    name: 'Solo',
    price: '₹499',
    cadence: '/ month (test price)',
    features: 'Expanded fine-tuned LLM sessions and cloud-synced conversation history',
    status: 'Upcoming India-market hypothesis',
  },
  {
    id: 'founder',
    name: 'Founder',
    price: '₹1,499',
    cadence: '/ month (test price)',
    features: 'Consent-gated Blindspot Memory, pitch deck & memo stress-testing',
    status: 'Primary launch wedge for founders',
  },
  {
    id: 'studio',
    name: 'Studio',
    price: 'Custom',
    cadence: 'team scope',
    features: 'Shared team debate rooms and bespoke reasoning frameworks',
    status: 'On request',
  },
];

export const ProcessPricingSection: React.FC = () => {
  const [selectedId, setSelectedId] = useState<LaunchPlan['id']>('founder');
  const current = PLANS.find((p) => p.id === selectedId) || PLANS[2];

  const mailSubject = encodeURIComponent(`MOCTA Early Access Interest: ${current.name}`);
  const mailBody = encodeURIComponent(
    `Interested Tier (Proposed Hypothesis): ${current.name} (${current.price})\nRole (Founder / Investor / Researcher): \nMain decision I want to stress-test:`
  );

  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="w-full py-[clamp(56px,7vw,96px)] text-[#f7f6f2] border-t border-[#2d2d2a]"
    >
      <div className="sheet-pad">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div data-reveal className="lg:col-span-5 flex flex-col gap-5">
            <h2
              id="pricing-heading"
              className="font-serif-editorial text-[clamp(32px,3.8vw,54px)] leading-[0.98] tracking-[-0.03em] text-[#f7f6f2] max-w-[15ch]"
            >
              Launch plans &amp; roadmap
            </h2>
            <p className="text-[17px] text-[#a3a29a] leading-relaxed max-w-[34ch]">
              Built first as a <strong className="text-[#f7f6f2] font-medium">Founder Thinking Engine</strong>, expanding toward universal critical inquiry.
            </p>
            <p className="text-[13.5px] text-[#a3a29a] border-l-2 border-[#2b8bf2] pl-3.5 leading-relaxed max-w-[38ch]">
              <strong className="text-[#f7f6f2] font-medium">Full Transparency:</strong> Prices below are proposed India-market willingness-to-pay test hypotheses for hosted fine-tuned LLM access—not live recurring billing today.
            </p>
            <Link
              to="/pricing"
              className="self-start text-[14.5px] font-medium text-[#2b8bf2] hover:underline"
            >
              View full 5-stage build roadmap -&gt;
            </Link>
          </div>

          <div
            data-ui
            data-reveal
            style={{ ['--rd' as string]: '90ms' }}
            className="lg:col-span-7 border border-[#2d2d2a] bg-[#20201e] p-6 md:p-8 flex flex-col gap-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PLANS.map((plan) => {
                const isSelected = selectedId === plan.id;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedId(plan.id)}
                    className={`p-5 text-left border transition-colors duration-150 flex flex-col justify-between gap-3 ${
                      isSelected
                        ? 'bg-[#2b8bf2] border-[#2b8bf2] text-[#ffffff]'
                        : 'bg-[#171716] border-[#2d2d2a] text-[#f7f6f2] hover:bg-[#242422]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2 w-full">
                      <span className="text-[14.5px] font-medium">{plan.name}</span>
                      <span
                        className={`text-[12px] ${
                          isSelected ? 'text-[#ffffff]/90' : 'text-[#a3a29a]'
                        }`}
                      >
                        {plan.cadence}
                      </span>
                    </div>
                    <span className="font-serif-editorial text-[34px] leading-none tabular block">
                      {plan.price}
                    </span>
                    <span
                      className={`text-[13px] leading-snug ${
                        isSelected ? 'text-[#ffffff]/95' : 'text-[#a3a29a]'
                      }`}
                    >
                      {plan.features}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-[#2d2d2a] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[13px] text-[#a3a29a] block">
                  {current.name} · {current.status}
                </span>
                <span className="font-serif-editorial text-[36px] leading-none tabular text-[#f7f6f2]">
                  {current.price}
                </span>
              </div>

              <a
                href={`mailto:hello@mocta.design?subject=${mailSubject}&body=${mailBody}`}
                className="bg-[#f7f6f2] hover:bg-[#2b8bf2] text-[#171716] hover:text-[#ffffff] px-7 py-3.5 text-[15px] font-medium inline-flex items-center justify-center gap-2 transition-colors duration-150"
              >
                <span>Join Early Access List</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
