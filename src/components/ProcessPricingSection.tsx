import React, { useEffect, useState } from 'react';
import { Link, useLocation } from '../lib/router';
import { ArrowUpRight, Check } from 'lucide-react';
import { WaitlistForm, WaitlistPlan } from './WaitlistForm';

const REPORT_PAYMENT_URL = (import.meta.env.VITE_REPORT_PAYMENT_URL || '').trim();

export const ProcessPricingSection: React.FC = () => {
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<WaitlistPlan>('pro');
  const { pathname } = useLocation();

  useEffect(() => {
    const onOpenWaitlist = (ev: Event) => {
      const detail = (ev as CustomEvent<{ plan?: WaitlistPlan }>).detail;
      if (detail?.plan) setSelectedPlan(detail.plan);
      setWaitlistOpen(true);
      window.setTimeout(() => {
        const el =
          document.getElementById('pricing-waitlist-anchor') ||
          document.getElementById('pricing');
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
    };
    window.addEventListener('mocta:open-waitlist', onOpenWaitlist);
    return () => window.removeEventListener('mocta:open-waitlist', onOpenWaitlist);
  }, []);

  const triggerWaitlistPlan = (plan: WaitlistPlan) => {
    setSelectedPlan(plan);
    setWaitlistOpen(true);
    window.setTimeout(() => {
      document
        .getElementById('pricing-waitlist-anchor')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 50);
  };

  const handleStartFreeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname === '/' || pathname === '/engine') {
      const target = document.getElementById('engine');
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="w-full py-[clamp(56px,7vw,96px)] text-[#f7f6f2] border-t border-[#2d2d2a]"
    >
      <div className="sheet-pad">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div data-reveal className="flex flex-col gap-4 max-w-[56ch]">
            <h2
              id="pricing-heading"
              className="font-serif-editorial text-[clamp(32px,3.8vw,54px)] leading-[0.98] tracking-[-0.03em] text-[#f7f6f2]"
            >
              Start free, pay only for heavy scrutiny
            </h2>
            <p className="text-[16.5px] text-[#a3a29a] leading-relaxed">
              No seed round subsidizing your delusions; Pro covers compute and pays for an honest critic.
            </p>
          </div>
          <Link
            to="/pricing"
            className="self-start text-[14.5px] font-medium text-[#2b8bf2] hover:underline shrink-0"
          >
            Read full build roadmap -&gt;
          </Link>
        </div>

        {/* Three INR Tier Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Card 1: Free */}
          <div className="rounded-xl border border-[#2d2d2a] bg-[#1a1a18] p-6 md:p-7 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-baseline justify-between gap-2 mb-3">
                <h3 className="text-[17px] font-medium text-[#f7f6f2]">Free</h3>
                <span className="text-[13px] text-[#2b8bf2] font-medium">Available now</span>
              </div>
              <p className="font-serif-editorial text-[40px] leading-none tabular text-[#f7f6f2] mb-5">
                ₹0
              </p>
              <ul className="space-y-2.5 text-[14.5px] text-[#a3a29a]">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#2b8bf2] shrink-0 mt-1" aria-hidden="true" />
                  <span>No login required; runs in browser</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#2b8bf2] shrink-0 mt-1" aria-hidden="true" />
                  <span>Hosted proxy allowance or unlimited BYO key</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#2b8bf2] shrink-0 mt-1" aria-hidden="true" />
                  <span>First-Principles, Steelman, Behavioral &amp; Pre-mortem lenses</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#2b8bf2] shrink-0 mt-1" aria-hidden="true" />
                  <span>Blindspot Sheet, PNG Share Card &amp; End Convo brief</span>
                </li>
              </ul>
            </div>

            <a
              href="#/engine"
              onClick={handleStartFreeClick}
              className="rounded-lg w-full min-h-[48px] border border-[#2d2d2a] bg-[#171716] hover:border-[#2b8bf2] text-[#f7f6f2] py-3 px-5 text-[15px] font-medium inline-flex items-center justify-between transition-colors"
            >
              <span>Start free</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          {/* Card 2: Pro */}
          <div className="rounded-xl border border-[#2b8bf2] bg-[#1a1a18] p-6 md:p-7 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-baseline justify-between gap-2 mb-3">
                <h3 className="text-[17px] font-medium text-[#f7f6f2]">Pro</h3>
                <span className="text-[13px] text-[#FFD0B8] font-medium">Early waitlist</span>
              </div>
              <div className="mb-5">
                <p className="font-serif-editorial text-[34px] leading-tight tabular text-[#f7f6f2]">
                  ~₹299/mo
                </p>
                <p className="text-[13px] text-[#a3a29a] mt-1">
                  Student ₹149–₹199/mo · Planned price. May change.
                </p>
              </div>
              <ul className="space-y-2.5 text-[14.5px] text-[#a3a29a]">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#2b8bf2] shrink-0 mt-1" aria-hidden="true" />
                  <span>No daily proxy caps; zero key setup</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#2b8bf2] shrink-0 mt-1" aria-hidden="true" />
                  <span>Longer multi-session Blindspot Memory (opt-in)</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#2b8bf2] shrink-0 mt-1" aria-hidden="true" />
                  <span>Target schemas for ChatGPT, Claude, Cursor &amp; Gemini</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#2b8bf2] shrink-0 mt-1" aria-hidden="true" />
                  <span>Pitch deck &amp; spec upload scrutiny</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => triggerWaitlistPlan('pro')}
              className="rounded-lg w-full min-h-[48px] bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] py-3 px-5 text-[15px] font-medium inline-flex items-center justify-between transition-colors"
            >
              <span>Join Pro waitlist</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Card 3: Pitch Stress-Test Report */}
          <div className="rounded-xl border border-[#2d2d2a] bg-[#1a1a18] p-6 md:p-7 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-baseline justify-between gap-2 mb-3">
                <h3 className="text-[17px] font-medium text-[#f7f6f2]">Pitch Stress-Test Report</h3>
                <span className="text-[13px] text-[#a3a29a] font-medium">One-time</span>
              </div>
              <div className="mb-5">
                <p className="font-serif-editorial text-[34px] leading-tight tabular text-[#f7f6f2]">
                  ₹499–₹999
                </p>
                <p className="text-[13px] text-[#a3a29a] mt-1">
                  Per deck or memo · Pre-pitch teardown
                </p>
              </div>
              <ul className="space-y-2.5 text-[14.5px] text-[#a3a29a]">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#2b8bf2] shrink-0 mt-1" aria-hidden="true" />
                  <span>Full Pre-mortem &amp; investor objection breakdown</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#2b8bf2] shrink-0 mt-1" aria-hidden="true" />
                  <span>Written 48-hour demand falsification checklist</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#2b8bf2] shrink-0 mt-1" aria-hidden="true" />
                  <span>Portable Cursor/Claude execution handoff brief</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#2b8bf2] shrink-0 mt-1" aria-hidden="true" />
                  <span>Delivered before demo days or angel calls</span>
                </li>
              </ul>
            </div>

            {REPORT_PAYMENT_URL ? (
              <a
                href={REPORT_PAYMENT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg w-full min-h-[48px] border border-[#2d2d2a] bg-[#171716] hover:border-[#2b8bf2] text-[#f7f6f2] py-3 px-5 text-[15px] font-medium inline-flex items-center justify-between transition-colors"
              >
                <span>Order stress-test report</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => triggerWaitlistPlan('report')}
                className="rounded-lg w-full min-h-[48px] border border-[#2d2d2a] bg-[#171716] hover:border-[#2b8bf2] text-[#f7f6f2] py-3 px-5 text-[15px] font-medium inline-flex items-center justify-between transition-colors"
              >
                <span>Request report access</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Incubator / College Line */}
        <div className="mt-6 rounded-xl border border-[#2d2d2a] bg-[#1a1a18] px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-[14.5px] text-[#a3a29a]">
            <strong className="text-[#f7f6f2] font-medium">For incubators and colleges:</strong>{' '}
            run founder cohorts or classroom case critiques without yes-man AI slop.
          </p>
          <button
            type="button"
            onClick={() => triggerWaitlistPlan('institution')}
            className="self-start sm:self-auto text-[14px] font-medium text-[#2b8bf2] hover:underline whitespace-nowrap"
          >
            Talk to us -&gt;
          </button>
        </div>

        {/* Inline Waitlist Capture */}
        {waitlistOpen && (
          <div
            id="pricing-waitlist-anchor"
            data-ui
            className="mt-6 rounded-xl border border-[#2b8bf2]/60 bg-[#1a1a18] p-6 md:p-8 flex flex-col gap-4"
          >
            <div>
              <h3 className="text-[16px] font-medium text-[#f7f6f2] mb-1">
                Join the Mocta waitlist
              </h3>
              <p className="text-[14.5px] text-[#a3a29a]">
                Pick the tier you care about and optionally share what idea or decision you are stress-testing.
              </p>
            </div>
            <WaitlistForm idPrefix="pricing-waitlist" defaultPlan={selectedPlan} />
          </div>
        )}
      </div>
    </section>
  );
};
