export interface RouteSeoMeta {
  title: string;
  description: string;
  canonicalPath?: string;
}

const DEFAULT_SEO: RouteSeoMeta = {
  title: 'Mocta — AI that refuses to agree with you.',
  description:
    'AI that refuses to agree with you. Mocta stress-tests your belief or startup idea through Socratic lenses, builds a Blindspot Sheet with a 48-hour test, and exports a portable prompt.',
};

const ROUTE_META: Record<string, RouteSeoMeta> = {
  '/': DEFAULT_SEO,
  '/engine': {
    title: 'Mocta Live Engine — AI that refuses to agree with you.',
    description:
      'Run a 1-on-1 or multi-perspective dialectical critique, inspect your live Blindspot Sheet, and export a brief for ChatGPT, Claude, Cursor, or Gemini.',
  },
  '/engines': {
    title: 'Lenses & Philosophers — Mocta',
    description:
      'Explore First-Principles, Steelman, Behavioral, Pre-mortem, and classical lenses used by Mocta — AI that refuses to agree with you.',
  },
  '/pricing': {
    title: 'Pricing & Roadmap — Mocta',
    description:
      'Start free at ₹0 with no signup wall. View planned India INR Pro pricing, Pitch Stress-Test Reports, and Mocta’s Now/Next/Later roadmap.',
  },
  '/brand': {
    title: 'Brand Kit — Mocta',
    description:
      'Logo files, dark paper palette tokens, Newsreader + Inter Tight typography, and voice guidelines for Mocta — AI that refuses to agree with you.',
  },
  '/compliance': {
    title: 'AI Disclosure & Safety — Mocta',
    description:
      'Transparent disclosure of Mocta AI character behavior, human-oversight notices, 112 / Tele-MANAS crisis safeguards, and governance alignment.',
  },
  '/privacy': {
    title: 'Privacy Policy (Draft) — Mocta',
    description:
      'How Mocta handles local browser storage, stateless proxy inference, BYO API keys, waitlist consent, and DPDPA rights.',
  },
  '/terms': {
    title: 'Terms of Use (Draft) — Mocta',
    description:
      'Draft terms covering free browser usage, non-advisory limits of Mocta outputs, intellectual property, and jurisdiction.',
  },
  '/refund': {
    title: 'Cancellation & Refund Policy (Draft) — Mocta',
    description:
      'Draft INR subscription and Stress-Test Report cancellation and refund terms for Mocta.',
  },
  '/guides/stress-test-startup-idea': {
    title: 'How to Stress-Test a Startup Idea Before Building — Mocta',
    description:
      'A practical founder method to uncover hidden assumptions and run a 48-hour falsification test before writing code, with Mocta.',
  },
  '/guides/premortem-template': {
    title: 'How to Run a 20-Minute Pre-Mortem — Mocta',
    description:
      'Imagine your launch failed six months from now and work backwards to catch silent distribution, pricing, and technical risks early.',
  },
  '/guides/steelman-argument': {
    title: 'Steelmanning: Make the Strongest Case Against Yourself — Mocta',
    description:
      'Stop fighting strawmen. Learn how building the strongest opposing case strengthens startup bets, product calls, and research.',
  },
};

function upsertMeta(selector: string, attrName: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function applyRouteSeo(pathname: string): void {
  if (typeof document === 'undefined') return;
  const meta = ROUTE_META[pathname] || DEFAULT_SEO;

  document.title = meta.title;
  upsertMeta('meta[name="description"]', 'name', 'description', meta.description);
  upsertMeta('meta[property="og:title"]', 'property', 'og:title', meta.title);
  upsertMeta('meta[property="og:description"]', 'property', 'og:description', meta.description);
  upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title);
  upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', meta.description);

  const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonical) {
    const cleanPath = pathname === '/' ? '' : `#${pathname}`;
    canonical.href = `https://mocta.in/${cleanPath}`;
  }
}
