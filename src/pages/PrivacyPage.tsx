import React from 'react';
import { Link } from '../lib/router';
import { SubPageNav } from '../components/SubPageNav';
import { LegalDraftBanner } from '../components/LegalDraftBanner';

export const LEGAL_DRAFT = true;

export const PrivacyPage: React.FC = () => {
  return (
    <>
      <SubPageNav />
      <article className="sheet-pad py-[clamp(48px,6vw,88px)] text-[#f7f6f2] max-w-[820px]">
        <p className="text-[13px] uppercase tracking-[0.08em] text-[#2b8bf2] font-medium mb-3">
          PRIVACY &amp; DATA HANDLING · DPDPA 2023 / GDPR · DRAFT
        </p>
        <h1 className="font-serif-editorial text-[clamp(30px,4vw,54px)] leading-[1.0] tracking-[-0.03em] mb-6">
          Privacy Policy
        </h1>

        <LegalDraftBanner version="v0.9 Draft" lastUpdated="December 2026" />

        <div className="rounded-xl divide-y divide-[#2d2d2a] border-t border-b border-[#2d2d2a] text-[15.5px]">
          <section className="py-6 space-y-2">
            <h2 className="text-[18px] font-medium text-[#f7f6f2]">1. Local-First Browser Storage</h2>
            <p className="text-[#a3a29a] leading-relaxed">
              Mocta does not require user accounts or passwords. Chat threads, uploaded session documents, custom personas, and optional Blindspot Memory live inside your browser’s localStorage on your device. You can erase all stored Mocta data anytime in one click under{' '}
              <strong className="text-[#f7f6f2]">Settings -&gt; Memory -&gt; Delete my local data</strong>.
            </p>
          </section>

          <section className="py-6 space-y-2">
            <h2 className="text-[18px] font-medium text-[#f7f6f2]">2. Bring-Your-Own API Key (BYO) &amp; Hosted Proxy</h2>
            <p className="text-[#a3a29a] leading-relaxed">
              If you paste your own OpenRouter, Groq, Gemini, OpenAI, or Anthropic key, it is held strictly in browser <code className="text-[#f7f6f2]">sessionStorage</code> for the open tab and sent only directly to that provider over HTTPS. If you use hosted demo turns without a key, messages pass statelessly through our Cloudflare Worker proxy solely to complete your turn and enforce daily IP rate limits without training database retention.
            </p>
          </section>

          <section className="py-6 space-y-2">
            <h2 className="text-[18px] font-medium text-[#f7f6f2]">3. No Ad Cookies &amp; Cookieless Aggregate Analytics</h2>
            <p className="text-[#a3a29a] leading-relaxed">
              Mocta sets zero advertising or tracking cookies. When optional privacy-respecting analytics (Plausible / Umami) is enabled in production builds, we respect Do-Not-Track (<code className="text-[#f7f6f2]">DNT</code>), never record personal identifiers, and never transmit conversation text, uploaded docs, API keys, or waitlist notes to analytics events.
            </p>
          </section>

          <section className="py-6 space-y-2">
            <h2 className="text-[18px] font-medium text-[#f7f6f2]">4. Waitlist &amp; Feedback Submissions (Explicit Consent)</h2>
            <p className="text-[#a3a29a] leading-relaxed">
              When you voluntarily submit the waitlist or quick-feedback form with your unticked consent box ticked, we collect only your email address, plan selection, optional topic/note, UTM campaign tag, and consent timestamp via Formspree strictly to contact you about Mocta launches. You may withdraw consent or request deletion anytime by emailing{' '}
              <a href="mailto:hello@mocta.in" className="text-[#2b8bf2] underline">
                hello@mocta.in
              </a>
              .
            </p>
          </section>

          <section className="py-6 space-y-2">
            <h2 className="text-[18px] font-medium text-[#f7f6f2]">5. Data Principal Rights (India DPDPA 2023) &amp; Grievance Officer</h2>
            <p className="text-[#a3a29a] leading-relaxed">
              You have the right to access, correct, or erase personal waitlist records and withdraw consent. Data Fiduciary:{' '}
              <code className="text-[#f7f6f2]">[PLACEHOLDER: Legal Entity Name]</code> · Grievance Officer:{' '}
              <code className="text-[#f7f6f2]">[PLACEHOLDER: Designated Grievance Officer Name]</code> · Address:{' '}
              <code className="text-[#f7f6f2]">[PLACEHOLDER: Registered City &amp; State, India]</code> · Contact:{' '}
              <a href="mailto:hello@mocta.in" className="text-[#f7f6f2] underline">
                hello@mocta.in
              </a>
              .
            </p>
          </section>
        </div>

        <div className="mt-8 flex flex-wrap gap-4 text-[14.5px]">
          <Link to="/compliance" className="text-[#2b8bf2] hover:underline">
            &lt;- AI Disclosure &amp; Safety
          </Link>
          <Link to="/terms" className="text-[#a3a29a] hover:text-[#f7f6f2]">
            Terms of Use -&gt;
          </Link>
          <Link to="/refund" className="text-[#a3a29a] hover:text-[#f7f6f2]">
            Refund Policy -&gt;
          </Link>
        </div>
      </article>
    </>
  );
};
