export type AnalyticsEventName =
  | 'session_started'
  | 'user_turn'
  | 'blindspot_generated'
  | 'end_convo_clicked'
  | 'handoff_copied'
  | 'handoff_downloaded'
  | 'share_card_downloaded'
  | 'waitlist_submitted'
  | 'feedback_submitted'
  | 'limit_reached'
  | 'key_added';

export interface UtmParams {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
}

const UTM_STORAGE_KEY = 'mocta_utm_v1';

declare global {
  interface Window {
    plausible?: (
      event: string,
      options?: { props?: Record<string, string | number | boolean> }
    ) => void;
    umami?: {
      track: (
        event: string,
        props?: Record<string, string | number | boolean>
      ) => void;
    };
  }
}

export function isDntEnabled(): boolean {
  if (typeof navigator === 'undefined') return true;
  const dnt =
    navigator.doNotTrack ||
    (window as unknown as { doNotTrack?: string }).doNotTrack ||
    (navigator as unknown as { msDoNotTrack?: string }).msDoNotTrack;
  return dnt === '1' || dnt === 'yes';
}

export function captureUtms(): UtmParams {
  if (typeof window === 'undefined') return {};
  try {
    const search = new URLSearchParams(window.location.search);
    const hashQuery = window.location.hash.includes('?')
      ? new URLSearchParams(window.location.hash.split('?')[1])
      : null;

    const picked: UtmParams = {};
    const keys: (keyof UtmParams)[] = [
      'utm_source',
      'utm_medium',
      'utm_campaign',
      'utm_term',
      'utm_content',
    ];

    for (const k of keys) {
      const val = search.get(k) || hashQuery?.get(k) || '';
      if (val.trim()) picked[k] = val.trim().slice(0, 120);
    }

    if (Object.keys(picked).length > 0) {
      window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(picked));
      return picked;
    }

    const existing = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    return existing ? (JSON.parse(existing) as UtmParams) : {};
  } catch {
    return {};
  }
}

export function getCapturedUtms(): UtmParams {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as UtmParams) : {};
  } catch {
    return {};
  }
}

let initialized = false;

export function initAnalytics(): void {
  if (initialized || typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }
  initialized = true;
  captureUtms();

  if (isDntEnabled()) return;

  const domain = (import.meta.env.VITE_ANALYTICS_DOMAIN || '').trim();
  const plausibleSrc = (
    import.meta.env.VITE_PLAUSIBLE_SCRIPT_URL ||
    'https://plausible.io/js/script.js'
  ).trim();
  const umamiId = (import.meta.env.VITE_UMAMI_WEBSITE_ID || '').trim();
  const umamiSrc = (import.meta.env.VITE_UMAMI_SCRIPT_URL || '').trim();

  if (domain && plausibleSrc) {
    const script = document.createElement('script');
    script.defer = true;
    script.setAttribute('data-domain', domain);
    script.src = plausibleSrc;
    document.head.appendChild(script);
  } else if (umamiId && umamiSrc) {
    const script = document.createElement('script');
    script.defer = true;
    script.setAttribute('data-website-id', umamiId);
    script.src = umamiSrc;
    document.head.appendChild(script);
  }
}

const ALLOWED_PROP_KEYS = new Set([
  'mode',
  'lens',
  'target',
  'style',
  'plan',
  'rating',
  'provider',
  'intent',
  'count',
  'page',
]);

export function trackEvent(
  event: AnalyticsEventName,
  props?: Record<string, string | number | boolean>
): void {
  if (typeof window === 'undefined' || isDntEnabled()) return;

  const safeProps: Record<string, string | number | boolean> = {};
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (ALLOWED_PROP_KEYS.has(k) && v !== undefined) {
        safeProps[k] = typeof v === 'string' ? v.slice(0, 64) : v;
      }
    }
  }

  try {
    if (typeof window.plausible === 'function') {
      window.plausible(event, { props: safeProps });
    }
    if (window.umami && typeof window.umami.track === 'function') {
      window.umami.track(event, safeProps);
    }
  } catch {
    // non-fatal analytics failure
  }
}
