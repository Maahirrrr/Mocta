import React from 'react';
import { SubPageNav } from '../components/SubPageNav';

export const PrivacyPage: React.FC = () => {
  return (
    <>
      <SubPageNav />
      <article className="sheet-pad py-[clamp(48px,6vw,88px)] text-[#f7f6f2] max-w-[880px]">
        <p className="text-[13.5px] text-[#2b8bf2] font-medium mb-3">
          PRIVACY NOTICE · DPDPA 2023 &amp; GDPR ALIGNED
        </p>
        <h1 className="font-serif-editorial text-[clamp(36px,4.2vw,54px)] leading-[1.0] tracking-[-0.03em] mb-6">
          Privacy Policy
        </h1>
        <p className="text-[14px] text-[#a3a29a] mb-10">
          Effective Date: December 1, 2026 · Contact / Grievance Officer:{' '}
          <a href="mailto:hello@mocta.in" className="text-[#2b8bf2] underline">
            hello@mocta.in
          </a>
        </p>

        <div className="space-y-8 text-[15.5px] text-[#a3a29a] leading-relaxed">
          <section>
            <h2 className="text-[19px] font-medium text-[#f7f6f2] mb-2">
              1. What Data This Static Preview Processes
            </h2>
            <p>
              This version of MOCTA is a static web application hosted on GitHub Pages. When you use the default browser mode, theses and chat turns are evaluated strictly inside your local browser session and are not transmitted to any MOCTA backend database.
            </p>
          </section>

          <section>
            <h2 className="text-[19px] font-medium text-[#f7f6f2] mb-2">
              2. Consent-Gated Anti-Reset Memory (DPDPA Section 6)
            </h2>
            <p>
              Cross-session pattern storage is disabled by default. Only if you explicitly check <em>Opt-in Anti-Reset Memory</em> are anonymized pattern counts (e.g., category themes and dates) saved locally inside your browser’s <code className="text-[#f7f6f2]">localStorage</code>. Unchecking consent or clicking <em>Erase</em> deletes all stored entries immediately.
            </p>
          </section>

          <section>
            <h2 className="text-[19px] font-medium text-[#f7f6f2] mb-2">
              3. Optional BYO API Key Mode
            </h2>
            <p>
              If you voluntarily paste an OpenAI API key in the Workspace settings, the key stays exclusively inside that tab’s <code className="text-[#f7f6f2]">sessionStorage</code> (wiped when you clear it or close the tab) and requests go directly from your browser to OpenAI’s API under your own provider account terms.
            </p>
          </section>

          <section>
            <h2 className="text-[19px] font-medium text-[#f7f6f2] mb-2">
              4. External Infrastructure Assets &amp; Zero Trackers
            </h2>
            <p>
              MOCTA embeds zero advertising cookies, zero analytics pixels, and zero session replay scripts. Static typography stylesheets load from Google Fonts CDN and procedural shader textures load with <code className="text-[#f7f6f2]">crossOrigin="anonymous"</code> over HTTPS. Standard GitHub Pages HTTP delivery logs may apply at the hosting layer.
            </p>
          </section>

          <section>
            <h2 className="text-[19px] font-medium text-[#f7f6f2] mb-2">
              5. Your Rights (Access, Correction &amp; Erasure)
            </h2>
            <p>
              Because local memory stays on your own device, you can export or wipe your entire local history anytime. When hosted accounts and fine-tuned backend APIs launch in Version 3, an explicit updated notice and self-serve account deletion workflow will precede any server data collection.
            </p>
          </section>
        </div>
      </article>
    </>
  );
};
