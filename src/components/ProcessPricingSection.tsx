import React, { useEffect, useState } from 'react';
import { Link, useLocation } from '../lib/router';
import { ArrowUpRight, Check } from 'lucide-react';
import { WaitlistForm } from './WaitlistForm';

export const ProcessPricingSection: React.FC = () => {
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onOpenWaitlist = () => {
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
      className="rounded-lg w-full py-[clamp(56px,7vw,96px)] text-[#f7f6f2] border-t border-[#2d2d2a]"
    >
      <div className="sheet-pad">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start mb-10">
          <div data-reveal className="lg:col-span-5 flex flex-col gap-5">
            <h2
              id="pricing-heading"
              className="font-serif-editorial text-[clamp(32px,3.8vw,54px)] leading-[0.98] tracking-[-0.03em] text-[#f7f6f2] max-w-[14ch]"
            >
              Start free, upgrade later
            </h2>
            <p className="text-[17px] text-[#a3a29a] leading-relaxed max-w-[36ch]">
              Run adversarial stress-tests today with zero paywall. Hosted Pro features launch once early demand is validated.
            </p>
            <Link
              to="/pricing"
              className="self-start text-[14.5px] font-medium text-[#2b8bf2] hover:underline"
            >
              Read full build roadmap -&gt;
            </Link>
          </div>

          {/* Two-card layout: Free + Pro (Coming soon) */}
          <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Free Card */}
            <div className="rounded-xl border border-[#2d2d2a] bg-[#1a1a18] p-6 md:p-7 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-baseline justify-between gap-2 mb-3">
                  <h3 className="text-[17px] font-medium text-[#f7f6f2]">Free</h3>
                  <span className="text-[14px] text-[#2b8bf2] font-medium">Available now</span>
                </div>
                <p className="font-serif-editorial text-[42px] leading-none tabular text-[#f7f6f2] mb-5">
                  ₹0
                </p>
                <ul className="space-y-2.5 text-[15px] text-[#a3a29a]">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#2b8bf2] shrink-0 mt-1" aria-hidden="true" />
                    <span>Local browser stress-tests</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#2b8bf2] shrink-0 mt-1" aria-hidden="true" />
                    <span>BYO API key (session only)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#2b8bf2] shrink-0 mt-1" aria-hidden="true" />
                    <span>First-Principles, Steelman &amp; Behavioral lenses</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#2b8bf2] shrink-0 mt-1" aria-hidden="true" />
                    <span>End Convo portable prompt export</span>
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

            {/* Pro Card */}
            <div className="rounded-xl border border-[#2b8bf2] bg-[#1a1a18] p-6 md:p-7 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-baseline justify-between gap-2 mb-3">
                  <h3 className="text-[17px] font-medium text-[#f7f6f2]">Pro</h3>
                  <span className="text-[14px] text-[#FFD0B8] font-medium">Coming soon</span>
                </div>
                <p className="font-serif-editorial text-[34px] leading-tight tabular text-[#f7f6f2] mb-5">
                  ₹499/mo <span className="text-[16px] text-[#a3a29a] font-sans">(planned)</span>
                </p>
                <ul className="space-y-2.5 text-[15px] text-[#a3a29a]">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#2b8bf2] shrink-0 mt-1" aria-hidden="true" />
                    <span>Pattern &amp; Blindspot Memory across sessions</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#2b8bf2] shrink-0 mt-1" aria-hidden="true" />
                    <span>Pitch deck &amp; strategy memo stress-testing</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#2b8bf2] shrink-0 mt-1" aria-hidden="true" />
                    <span>Custom prompt schemas for Cursor &amp; Claude</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#2b8bf2] shrink-0 mt-1" aria-hidden="true" />
                    <span>Hosted inference with zero setup</span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() => setWaitlistOpen((prev) => !prev)}
                aria-expanded={waitlistOpen}
                className="rounded-lg w-full min-h-[48px] bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] py-3 px-5 text-[15px] font-medium inline-flex items-center justify-between transition-colors"
              >
                <span>Join the waitlist</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Inline Pro Waitlist Capture */}
        {waitlistOpen && (
          <div
            id="pricing-waitlist-anchor"
            data-ui
            className="rounded-xl border border-[#2b8bf2]/60 bg-[#1a1a18] p-6 md:p-8 flex flex-col gap-4"
          >
            <div>
              <h3 className="text-[16px] font-medium text-[#f7f6f2] mb-1">
                Join the Pro waitlist (₹499/mo planned)
              </h3>
              <p className="text-[14.5px] text-[#a3a29a]">
                Share your email and optionally tell us what thesis, pitch, or decision you want MOCTA Pro built to examine.
              </p>
            </div>
            <WaitlistForm idPrefix="pricing-waitlist" />
          </div>
        )}
      </div>
    </section>
  );
};
