import React from 'react';
import { Link } from '../lib/router';
import { SubPageNav } from '../components/SubPageNav';
import { LegalDraftBanner } from '../components/LegalDraftBanner';

export const LEGAL_DRAFT = true;

export const RefundPage: React.FC = () => {
  return (
    <>
      <SubPageNav />
      <article className="sheet-pad py-[clamp(48px,6vw,88px)] text-[#f7f6f2] max-w-[820px]">
        <p className="text-[13px] uppercase tracking-[0.08em] text-[#2b8bf2] font-medium mb-3">
          BILLING &amp; CONSUMER TERMS · DRAFT
        </p>
        <h1 className="font-serif-editorial text-[clamp(30px,4vw,52px)] leading-[1.0] tracking-[-0.03em] mb-6">
          Cancellation &amp; Refund Policy
        </h1>

        <LegalDraftBanner version="v0.9 Draft" lastUpdated="December 2026" />

        <div className="rounded-xl divide-y divide-[#2d2d2a] border-t border-b border-[#2d2d2a] text-[15.5px]">
          <section className="py-6 space-y-2">
            <h2 className="text-[18px] font-medium text-[#f7f6f2]">1. Current Free Preview Status</h2>
            <p className="text-[#a3a29a] leading-relaxed">
              Mocta currently operates without paid billing enabled. No card, UPI mandate, or auto-debit is collected during preview usage or waitlist registration.
            </p>
          </section>

          <section className="py-6 space-y-2">
            <h2 className="text-[18px] font-medium text-[#f7f6f2]">2. Planned Pro Subscription (~₹299/mo · Student ₹149–₹199/mo)</h2>
            <p className="text-[#a3a29a] leading-relaxed">
              Once hosted billing launches via{' '}
              <code className="text-[#f7f6f2]">[PLACEHOLDER: Razorpay / Stripe India]</code>, you may cancel anytime before the next billing cycle to prevent renewal. First-time subscribers requesting cancellation within{' '}
              <code className="text-[#f7f6f2]">[PLACEHOLDER: 7 days]</code> of initial charge may write to{' '}
              <a href="mailto:hello@mocta.in" className="text-[#f7f6f2] underline">
                hello@mocta.in
              </a>{' '}
              for a full refund to the original payment method within{' '}
              <code className="text-[#f7f6f2]">[PLACEHOLDER: 5–7 business days]</code>.
            </p>
          </section>

          <section className="py-6 space-y-2">
            <h2 className="text-[18px] font-medium text-[#f7f6f2]">3. One-Off Pitch Stress-Test Reports (₹499–₹999)</h2>
            <p className="text-[#a3a29a] leading-relaxed">
              For one-time teardown reports, if you cancel before analysis work starts, a full refund applies. Once delivery begins, partial or technical-failure refunds are reviewed case-by-case under the Consumer Protection Act, 2019 (India).
            </p>
          </section>

          <section className="py-6 space-y-2">
            <h2 className="text-[18px] font-medium text-[#f7f6f2]">4. Billing Entity &amp; Grievance Contact</h2>
            <p className="text-[#a3a29a] leading-relaxed">
              Legal entity: <code className="text-[#f7f6f2]">[PLACEHOLDER: Legal Entity Name]</code> · Address:{' '}
              <code className="text-[#f7f6f2]">[PLACEHOLDER: City, State, India]</code> · Billing email:{' '}
              <a href="mailto:hello@mocta.in" className="text-[#f7f6f2] underline">
                hello@mocta.in
              </a>
              .
            </p>
          </section>
        </div>

        <div className="mt-8 flex flex-wrap gap-4 text-[14.5px]">
          <Link to="/pricing" className="text-[#2b8bf2] hover:underline">
            &lt;- Pricing &amp; Roadmap
          </Link>
          <Link to="/terms" className="text-[#a3a29a] hover:text-[#f7f6f2]">
            Terms of Use -&gt;
          </Link>
        </div>
      </article>
    </>
  );
};
