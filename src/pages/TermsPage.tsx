import React from 'react';
import { SubPageNav } from '../components/SubPageNav';

export const TermsPage: React.FC = () => {
  return (
    <>
      <SubPageNav />
      <article className="sheet-pad py-[clamp(48px,6vw,88px)] text-[#f7f6f2] max-w-[880px]">
        <p className="text-[13.5px] text-[#2b8bf2] font-medium mb-3">
          TERMS &amp; ACCEPTABLE USE
        </p>
        <h1 className="font-serif-editorial text-[clamp(36px,4.2vw,54px)] leading-[1.0] tracking-[-0.03em] mb-6">
          Terms of Use
        </h1>
        <p className="text-[14px] text-[#a3a29a] mb-10">
          Updated: December 1, 2026 · Contact:{' '}
          <a href="mailto:hello@mocta.design" className="text-[#2b8bf2] underline">
            hello@mocta.design
          </a>
        </p>

        <div className="space-y-8 text-[15.5px] text-[#a3a29a] leading-relaxed">
          <section>
            <h2 className="text-[19px] font-medium text-[#f7f6f2] mb-2">
              1. Dialectical Sparring Tool — Not Professional Advice
            </h2>
            <p>
              MOCTA generates structured counterarguments, questions, and reasoning observations to help test ideas. Outputs are never legal, financial, investment, tax, medical, or psychological advice. Cognitive pattern tags represent observed argument structures and are not clinical diagnoses.
            </p>
          </section>

          <section>
            <h2 className="text-[19px] font-medium text-[#f7f6f2] mb-2">
              2. Ownership of Input &amp; Exported Briefs
            </h2>
            <p>
              You retain 100% ownership and full rights over every thesis you write and every Portable Intelligence Handoff Markdown brief you export or copy into external AI tools.
            </p>
          </section>

          <section>
            <h2 className="text-[19px] font-medium text-[#f7f6f2] mb-2">
              3. Prohibited High-Risk Applications (EU AI Act &amp; Safety Guardrails)
            </h2>
            <p>
              You may not deploy MOCTA to make automated decisions affecting employment hiring/firing, creditworthiness, insurance eligibility, law enforcement profiling, biometric categorization, or clinical diagnostics.
            </p>
          </section>

          <section>
            <h2 className="text-[19px] font-medium text-[#f7f6f2] mb-2">
              4. As-Is Early Preview Warranty
            </h2>
            <p>
              MOCTA is provided on an “as is” basis during public prototype testing. Pricing figures listed on the Pricing &amp; Roadmap page represent proposed early-access hypotheses and do not form binding billing contracts.
            </p>
          </section>
        </div>
      </article>
    </>
  );
};
