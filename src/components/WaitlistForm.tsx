import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';

export const WAITLIST_ENDPOINT = (
  import.meta.env.VITE_WAITLIST_ENDPOINT || 'https://formspree.io/f/YOUR_FORM_ID'
).trim();

interface WaitlistFormProps {
  idPrefix?: string;
  compact?: boolean;
  defaultFocus?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const WaitlistForm: React.FC<WaitlistFormProps> = ({
  idPrefix = 'waitlist',
  compact = false,
  defaultFocus = '',
}) => {
  const [email, setEmail] = useState('');
  const [focus, setFocus] = useState(defaultFocus);
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (import.meta.env.DEV && WAITLIST_ENDPOINT.includes('YOUR_FORM_ID')) {
      console.warn(
        '[Mocta Waitlist] VITE_WAITLIST_ENDPOINT is still set to the Formspree placeholder. Configure .env before production.'
      );
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    // Silent drop if hidden spam honeypot filled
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

    try {
      const res = await fetch(WAITLIST_ENDPOINT, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: cleanEmail,
          stress_test_topic: focus.trim() || '(not specified)',
          _gotcha: honeypot,
        }),
      });

      if (!res.ok) {
        throw new Error(`Submission failed (HTTP ${res.status}).`);
      }

      setStatus('success');
      setEmail('');
      setFocus('');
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
          <span>You’re on the list.</span>
        </span>
        <button
          type="button"
          onClick={() => setStatus('idle')}
          className="text-[12.5px] text-[#a3a29a] hover:text-[#f7f6f2] underline"
        >
          Add another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2.5 w-full">
      {/* Hidden anti-spam honeypot */}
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
          className="rounded-lg flex-1 min-h-[46px] bg-[#111110] border border-[#2d2d2a] px-3.5 py-2.5 text-[16px] sm:text-[15px] text-[#f7f6f2] placeholder:text-[#a3a29a]/80 focus:outline-none focus:border-[#2b8bf2]"
        />

        <label htmlFor={`${idPrefix}-focus`} className="sr-only">
          What do you want to stress-test? (optional)
        </label>
        <input
          id={`${idPrefix}-focus`}
          type="text"
          value={focus}
          onChange={(e) => setFocus(e.target.value)}
          placeholder="What do you want to stress-test? (optional)"
          className="rounded-lg flex-1 sm:flex-[1.38] min-h-[46px] bg-[#111110] border border-[#2d2d2a] px-3.5 py-2.5 text-[16px] sm:text-[15px] text-[#f7f6f2] placeholder:text-[#a3a29a]/80 focus:outline-none focus:border-[#2b8bf2]"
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

      {status === 'error' && errorMsg && (
        <p role="alert" className="text-[13px] text-[#FFD0B8]">
          {errorMsg}
        </p>
      )}
    </form>
  );
};
