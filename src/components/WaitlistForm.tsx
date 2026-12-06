import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import { Link } from '../lib/router';
import { getCapturedUtms, trackEvent } from '../lib/analytics';

export const WAITLIST_ENDPOINT = (
  import.meta.env.VITE_WAITLIST_ENDPOINT || 'https://formspree.io/f/YOUR_FORM_ID'
).trim();

export type WaitlistPlan = 'free' | 'pro' | 'report' | 'institution';

interface WaitlistFormProps {
  idPrefix?: string;
  compact?: boolean;
  defaultFocus?: string;
  defaultPlan?: WaitlistPlan;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const WaitlistForm: React.FC<WaitlistFormProps> = ({
  idPrefix = 'waitlist',
  compact = false,
  defaultFocus = '',
  defaultPlan = 'pro',
}) => {
  const [email, setEmail] = useState('');
  const [plan, setPlan] = useState<WaitlistPlan>(defaultPlan);
  const [focus, setFocus] = useState(defaultFocus);
  const [consentChecked, setConsentChecked] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setPlan(defaultPlan);
  }, [defaultPlan]);

  useEffect(() => {
    const onSelectPlan = (ev: Event) => {
      const detail = (ev as CustomEvent<{ plan?: WaitlistPlan }>).detail;
      if (detail?.plan) setPlan(detail.plan);
    };
    window.addEventListener('mocta:open-waitlist', onSelectPlan);
    return () => window.removeEventListener('mocta:open-waitlist', onSelectPlan);
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    if (honeypot.trim()) {
      setStatus('success');
      return;
    }

    const cleanEmail = email.trim();
    if (!EMAIL_RE.test(cleanEmail)) {
      setStatus('error');
      setErrorMsg('Enter a valid email address.');
      return;
    }

    if (!consentChecked) {
      setStatus('error');
      setErrorMsg('Please tick the privacy consent box before joining.');
      return;
    }

    if (WAITLIST_ENDPOINT.includes('YOUR_FORM_ID')) {
      if (import.meta.env.DEV) {
        console.warn('[Mocta Waitlist] Submission skipped: VITE_WAITLIST_ENDPOINT placeholder active.');
      }
      setStatus('error');
      setErrorMsg('Waitlist signups open shortly. Write to hello@mocta.in for early access.');
      return;
    }

    setSubmitting(true);
    setStatus('idle');
    setErrorMsg('');

    const utms = getCapturedUtms();

    try {
      const res = await fetch(WAITLIST_ENDPOINT, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: cleanEmail,
          plan,
          stress_test_topic: focus.trim() || '(not specified)',
          page: typeof window !== 'undefined' ? window.location.hash || '#/' : '/',
          consent_text_version: 'waitlist-v1',
          consent_timestamp: new Date().toISOString(),
          utm_source: utms.utm_source || '',
          utm_medium: utms.utm_medium || '',
          utm_campaign: utms.utm_campaign || '',
          utm_term: utms.utm_term || '',
          utm_content: utms.utm_content || '',
          _gotcha: honeypot,
        }),
      });

      if (!res.ok) {
        throw new Error(`Submission failed (HTTP ${res.status}).`);
      }

      trackEvent('waitlist_submitted', { plan });
      setStatus('success');
      setEmail('');
      setFocus('');
      setConsentChecked(false);
    } catch (err) {
      setStatus('error');
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not reach the waitlist endpoint right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (status === 'success') {
    return (
      <div
        role="status"
        className="border border-[#2f6e49] bg-[#1a2920] px-4 py-3.5 text-[14.5px] text-[#f7f6f2] flex items-center justify-between gap-3"
      >
        <span className="inline-flex items-center gap-2 font-medium">
          <Check className="w-4 h-4 text-[#b4e7c6]" aria-hidden="true" />
          <span>You’re on the list ({plan}). We will email only about this.</span>
        </span>
        <button
          type="button"
          onClick={() => setStatus('idle')}
          className="text-[12.5px] text-[#a3a29a] hover:text-[#f7f6f2] underline shrink-0"
        >
          Add another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3 w-full">
      <input
        type="text"
        name="_gotcha"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <div className={`flex flex-col ${compact ? 'gap-2' : 'sm:flex-row gap-2.5'}`}>
        <label htmlFor={`${idPrefix}-email`} className="sr-only">
          Email address
        </label>
        <input
          id={`${idPrefix}-email`}
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="founder@company.in"
          className="rounded-lg flex-1 min-w-0 min-h-[46px] bg-[#111110] border border-[#2d2d2a] px-3.5 py-2.5 text-[16px] sm:text-[15px] text-[#f7f6f2] placeholder:text-[#a3a29a]/80 focus:outline-none focus:border-[#2b8bf2]"
        />

        <label htmlFor={`${idPrefix}-plan`} className="sr-only">
          Interested tier
        </label>
        <select
          id={`${idPrefix}-plan`}
          value={plan}
          onChange={(e) => setPlan(e.target.value as WaitlistPlan)}
          className="rounded-lg sm:w-[170px] min-w-0 min-h-[46px] bg-[#111110] border border-[#2d2d2a] px-3 py-2.5 text-[14.5px] text-[#f7f6f2] focus:outline-none focus:border-[#2b8bf2]"
        >
          <option value="pro">Pro (~₹299/mo)</option>
          <option value="report">Stress-Test Report (₹499–999)</option>
          <option value="institution">Incubator / College</option>
          <option value="free">Free Updates</option>
        </select>

        <label htmlFor={`${idPrefix}-focus`} className="sr-only">
          Topic to stress-test (optional)
        </label>
        <input
          id={`${idPrefix}-focus`}
          type="text"
          value={focus}
          onChange={(e) => setFocus(e.target.value)}
          placeholder="Topic to stress-test (optional)"
          className="rounded-lg flex-1 min-w-0 sm:flex-[1.1] min-h-[46px] bg-[#111110] border border-[#2d2d2a] px-3.5 py-2.5 text-[16px] sm:text-[15px] text-[#f7f6f2] placeholder:text-[#a3a29a]/80 focus:outline-none focus:border-[#2b8bf2]"
        />

        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg min-h-[46px] bg-[#2b8bf2] hover:bg-[#1f78dc] disabled:opacity-50 text-[#ffffff] px-5 py-2.5 text-[15px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
        >
          <span>{submitting ? 'Sending...' : 'Join waitlist'}</span>
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <label
        htmlFor={`${idPrefix}-consent`}
        className="inline-flex items-start gap-2.5 text-[12.5px] text-[#a3a29a] cursor-pointer select-none"
      >
        <input
          id={`${idPrefix}-consent`}
          type="checkbox"
          checked={consentChecked}
          onChange={(e) => setConsentChecked(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-[#2d2d2a] bg-[#111110] accent-[#2b8bf2] shrink-0"
        />
        <span>
          Yes, email me about Mocta access under the{' '}
          <Link to="/privacy" className="text-[#f7f6f2] underline hover:text-[#2b8bf2]">
            Privacy Policy
          </Link>
          . You can opt out in one click anytime.
        </span>
      </label>

      {status === 'error' && errorMsg && (
        <p role="alert" className="text-[13px] text-[#FFD0B8]">
          {errorMsg}
        </p>
      )}
    </form>
  );
};
