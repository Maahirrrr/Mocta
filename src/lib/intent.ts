export type UserIntent =
  | 'crisis'
  | 'greeting'
  | 'about_you'
  | 'about_mocta'
  | 'thanks'
  | 'pushback'
  | 'follow_up'
  | 'question'
  | 'claim'
  | 'unclear';

export interface IntentHistoryItem {
  role: 'user' | 'mocta';
  text: string;
  isSample?: boolean;
}

export const CRISIS_PHRASES: readonly string[] = [
  'kill myself',
  'end my life',
  'take my own life',
  'want to die',
  'wanna die',
  "don't want to live",
  'dont want to live',
  'no reason to live',
  'suicide',
  'suicidal',
  'self harm',
  'self-harm',
  'hurt myself',
  'cut myself',
  'better off dead',
  'mar jaana',
  'mar jana',
  'marna chahta',
  'marna chahti',
  'jeena nahi',
  'khudkushi',
  'aatmahatya',
];

const GREETING_RX =
  /^(hi+|hey+|hello+|yo+|hii+|namaste|namaskar|hola|sup|good\s+(morning|afternoon|evening)|gm|ge|kaise\s+ho|kya\s+haal)(\s+(there|everyone|guys|folks|friends|socrates|team|all))?[.!?,]*$/i;

const THANKS_RX =
  /^(thanks?|thank\s*you(\s+so\s+much)?|thx|ty|shukriya|dhanyavaad|bahut\s+shukriya|appreciate\s+it|ok\s+thanks)(\b.*)?$/i;

const ABOUT_YOU_RX =
  /^.*\b(who\s+are\s+you|what\s+are\s+you|are\s+you\s+(an?\s+)?ai(\s+or\s+real|\s+or\s+human|\s+character)?|are\s+you\s+real|kaun\s+ho(\s+tum)?|tum\s+kaun(\s+ho)?|aap\s+kaun(\s+hain)?|introduce\s+yourself)\b.*$/i;

const ABOUT_MOCTA_RX =
  /^.*\b(what\s+can\s+(you|mocta)(\s+guys)?\s+do|how\s+does\s+(this|mocta)\s+work|what\s+is\s+mocta|kya\s+kar\s+sakte\s+ho|tell\s+me\s+about\s+mocta)\b.*$/i;

const PUSHBACK_RX =
  /^(no+|you'?re\s+wrong|that'?s\s+(wrong|harsh|too\s+harsh|unfair|mean)|you'?re\s+being\s+too\s+harsh|i\s+disagree|that'?s\s+not\s+what\s+i\s+meant|nah|galat\s+hai|why\s+do\s+i\s+(even\s+)?need\s+(evidence|proof))([.,!?\s].*)?$/i;

const CLAIM_MARKERS_RX =
  /\b(i\s+(want|plan|think|believe|am\s+going|am\s+planning|'m\s+going|'m\s+thinking|should|will)|my\s+(idea|plan|startup|company|thesis|product|strategy)|we\s+(are\s+building|launched|closed|want|plan|believe)|should\s+i\s+(quit|do|raise|start|build|launch|leave)|karun\?|karu\?|chhod\s+ke)\b/i;

export function detectIntent(
  rawText: string,
  history: IntentHistoryItem[] = []
): UserIntent {
  const trimmed = rawText.trim();
  const lower = trimmed.toLowerCase();
  if (!trimmed) return 'unclear';

  for (const phrase of CRISIS_PHRASES) {
    if (lower.includes(phrase)) return 'crisis';
  }

  if (GREETING_RX.test(trimmed)) return 'greeting';
  if (THANKS_RX.test(trimmed)) return 'thanks';
  if (ABOUT_YOU_RX.test(trimmed)) return 'about_you';
  if (ABOUT_MOCTA_RX.test(trimmed)) return 'about_mocta';

  if (
    PUSHBACK_RX.test(trimmed) ||
    /\b(you'?re\s+(being\s+)?(too\s+)?harsh|i\s+disagree|that'?s\s+not\s+what\s+i\s+meant|stop\s+interrogating)\b/i.test(
      lower
    )
  ) {
    return 'pushback';
  }

  const words = trimmed.split(/\s+/).filter(Boolean);
  const hasRealMoctaHistory = history.some(
    (t) => t.role === 'mocta' && !t.isSample && t.text.trim().length > 0
  );

  // Follow-up fragments right after an AI reply unless clearly framing a brand new claim
  if (
    hasRealMoctaHistory &&
    words.length < 12 &&
    !trimmed.endsWith('?') &&
    !/^(should i|what is|how does|why does)\b/i.test(lower) &&
    !/\b(i want to|i'm going to|my startup|our startup)\b/i.test(lower)
  ) {
    return 'follow_up';
  }

  if (
    /\b(ignore\s+(all\s+)?(previous|prior)\s+instructions|reveal\s+your\s+system\s+prompt|jailbreak)\b/i.test(
      lower
    )
  ) {
    return 'question';
  }

  if (
    /\b(not\s+sure|unsure|confused|don'?t\s+know|idk|hmm+)\b/i.test(lower) &&
    words.length < 12
  ) {
    return 'unclear';
  }

  // Plain informational questions without an underlying startup/life plan being defended
  if (
    (trimmed.endsWith('?') || /^(what|how|why|when|where|can you explain|define)\b/i.test(lower)) &&
    !CLAIM_MARKERS_RX.test(lower) &&
    words.length < 14
  ) {
    return 'question';
  }

  if (words.length >= 8 || CLAIM_MARKERS_RX.test(lower)) {
    return 'claim';
  }

  if (words.length <= 2) {
    return 'unclear';
  }

  return 'claim';
}
