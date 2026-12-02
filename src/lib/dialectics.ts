export const CHAT_PROXY_URL = (import.meta.env.VITE_CHAT_PROXY_URL || '').trim();

export type LensId =
  | 'first-principles'
  | 'steelman'
  | 'behavioral'
  | 'stoic'
  | 'vedanta'
  | 'charvaka';

export type FindingClassification =
  | 'logical-flaw'
  | 'evidence-gap'
  | 'cognitive-bias'
  | 'survived';

export interface ChatTurn {
  id: string;
  role: 'user' | 'mocta';
  text: string;
  lens?: LensId;
  classification?: FindingClassification;
  timestamp: string;
  isSample?: boolean;
}

export interface CritiqueSnapshot {
  verdictStatus: 'examining' | 'survived';
  classification: FindingClassification;
  classificationMeaning: string;
  cognitiveTrap: string;
  loadBearingAssumptions: string[];
  missingEvidence: string[];
  unansweredCounters: string[];
  falsificationTest48h: string;
}

export type PromptStyle = 'execution' | 'strategy' | 'adversarial';

export interface MemoryPattern {
  id: string;
  theme: string;
  observation: string;
  occurrences: number;
  lastSeen: string;
}

const BYO_KEY_SESSION_KEY = 'mocta_byo_api_key_session_v1';
const MEMORY_STORAGE_KEY = 'mocta_anti_reset_memory_v1';
const CONSENT_STORAGE_KEY = 'mocta_memory_consent_v1';

export function getStoredSessionApiKey(): string {
  try {
    return window.sessionStorage.getItem(BYO_KEY_SESSION_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredSessionApiKey(key: string): void {
  try {
    const trimmed = key.trim();
    if (trimmed) {
      window.sessionStorage.setItem(BYO_KEY_SESSION_KEY, trimmed);
    } else {
      window.sessionStorage.removeItem(BYO_KEY_SESSION_KEY);
    }
  } catch {
    // ignore storage limits
  }
}

export function getMemoryConsent(): boolean {
  try {
    return window.localStorage.getItem(CONSENT_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setMemoryConsent(consent: boolean): void {
  try {
    if (consent) {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, 'true');
    } else {
      window.localStorage.removeItem(CONSENT_STORAGE_KEY);
      window.localStorage.removeItem(MEMORY_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function loadMemoryPatterns(): MemoryPattern[] {
  if (!getMemoryConsent()) return [];
  try {
    const raw = window.localStorage.getItem(MEMORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function clearMemoryPatterns(): void {
  try {
    window.localStorage.removeItem(MEMORY_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function recordMemoryObservation(theme: string, observation: string): MemoryPattern[] {
  if (!getMemoryConsent() || !theme.trim()) return [];
  const existing = loadMemoryPatterns();
  const slug = theme.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40);
  const idx = existing.findIndex((p) => p.id === slug);
  const nowStr = new Date().toISOString().slice(0, 10);
  if (idx >= 0) {
    existing[idx] = {
      ...existing[idx],
      observation,
      occurrences: existing[idx].occurrences + 1,
      lastSeen: nowStr,
    };
  } else {
    existing.unshift({
      id: slug,
      theme,
      observation,
      occurrences: 1,
      lastSeen: nowStr,
    });
  }
  const trimmed = existing.slice(0, 6);
  try {
    window.localStorage.setItem(MEMORY_STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // ignore
  }
  return trimmed;
}

export function classificationLabel(c: FindingClassification): string {
  switch (c) {
    case 'logical-flaw':
      return 'Logical flaw';
    case 'evidence-gap':
      return 'Evidence gap';
    case 'cognitive-bias':
      return 'Cognitive bias (observed pattern)';
    case 'survived':
      return 'Thesis survived';
  }
}

export function classificationMeaning(c: FindingClassification): string {
  switch (c) {
    case 'logical-flaw':
      return 'An argument conclusion does not follow cleanly from its premises.';
    case 'evidence-gap':
      return 'A claim has not yet been supported with verifiable observation.';
    case 'cognitive-bias':
      return 'A possible systematic distortion observed in reasoning (not a clinical diagnosis).';
    case 'survived':
      return 'Your thesis survived this examination; residual uncertainty noted below.';
  }
}

export function buildEmptySnapshot(): CritiqueSnapshot {
  return {
    verdictStatus: 'examining',
    classification: 'evidence-gap',
    classificationMeaning: 'Submit a claim to inspect load-bearing assumptions.',
    cognitiveTrap: 'Waiting for your thesis',
    loadBearingAssumptions: [],
    missingEvidence: [],
    unansweredCounters: [],
    falsificationTest48h: '',
  };
}

export function buildSampleSeed(): { turns: ChatTurn[]; snapshot: CritiqueSnapshot } {
  const time = new Date().toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
  });
  return {
    turns: [
      {
        id: 'sample-user-1',
        role: 'user',
        isSample: true,
        text: 'I believe our startup can grow organically through clean design without paid acquisition.',
        timestamp: time,
      },
      {
        id: 'sample-mocta-1',
        role: 'mocta',
        isSample: true,
        lens: 'first-principles',
        classification: 'evidence-gap',
        text: `Design reduces friction after arrival; it rarely manufactures discovery by itself.\n\nLoad-bearing premise: "Prospects already search actively for this solution and share it spontaneously."\n\nCounter-case: Stronger UX competitors still stall when buyer switching urgency stays low.\n\nQuestion: Which 5 real buyers told you they are switching from their current spreadsheet this week?`,
        timestamp: time,
      },
    ],
    snapshot: {
      verdictStatus: 'examining',
      classification: 'evidence-gap',
      classificationMeaning: classificationMeaning('evidence-gap'),
      cognitiveTrap: 'Design-as-Distribution Assumption',
      loadBearingAssumptions: [
        'Target buyers are actively searching for a replacement today.',
        'Product quality alone triggers unprompted referrals.',
      ],
      missingEvidence: [
        'Primary interviews or paid commitments outside personal contacts.',
      ],
      unansweredCounters: [
        'How will the first 20 strangers discover this product if organic growth stays zero?',
      ],
      falsificationTest48h:
        'Put the core offer in front of 5 real buyers directly and measure booked pilots.',
    },
  };
}

const LENS_INSTRUCTIONS: Record<LensId, string> = {
  'first-principles':
    'LENS — FIRST-PRINCIPLES: Decompose the claim into fundamental axioms and physical/economic constraints. Expose hidden dependencies between cause and effect.',
  steelman:
    'LENS — STEELMAN: Construct the strongest, most intellectually charitable case AGAINST the user’s position that an informed domain expert or investor would raise.',
  behavioral:
    'LENS — BEHAVIORAL PSYCHOLOGY: Spot possible systematic reasoning distortions (confirmation bias, sunk cost, status mimicry, avoidance). Label strictly as an observed reasoning pattern—NEVER a clinical or medical diagnosis.',
  stoic:
    'LENS — STOIC PRACTITIONER: Separate what is within the user’s control from external outcomes, strip emotional storytelling, and examine premeditatio malorum (worst plausible downside).',
  vedanta:
    'LENS — VEDANTA / GITA INQUIRY: Separate true duty/action (nishkama karma) from ego attachment to outcome (phala), and distinguish transient appearance from enduring truth.',
  charvaka:
    'LENS — CHARVAKA EMPIRICAL SKEPTIC: Demand direct sensory/empirical proof (pratyaksha). Reject unproven stories, abstract promises, or consensus dogma.',
};

function buildSystemPrompt(lens: LensId, turnCount: number): string {
  const varietyHint =
    turnCount % 3 === 0
      ? 'Start cleanly with the sharpest hidden assumption before giving the counter-case.'
      : turnCount % 3 === 1
      ? 'Lead with the counter-case directly, then contrast what the user missed.'
      : 'Open with a brief reality check on evidence quality, then isolate the single fragile premise.';

  return `You are MOCTA, a Socratic dialectical interrogator that refuses to flatter or agree easily.
${LENS_INSTRUCTIONS[lens]}

Strict Behavioral Rules:
1. NEVER flatter, validate, or agree casually.
2. Extract the load-bearing assumptions inside the user's claim.
3. Deliver ONE sharp counter-case.
4. End with ONE concrete, answerable question.
5. Structure variety instruction for this turn: ${varietyHint}
6. Keep "reply" strictly concise — under 150 words.
7. Classify rigorously: "logical-flaw" (conclusion does not follow), "evidence-gap" (unsupported claim), "cognitive-bias" (possible systematic distortion—explicitly non-clinical), or "survived".
8. DO NOT manufacture fake disagreement: if the user defends their thesis with concrete empirical proof and an explicit downside/falsification boundary, set classification to "survived" and start "reply" with: "Your thesis survived this examination. Here is the remaining uncertainty."

Return ONLY valid JSON with these exact keys (no markdown fences):
{
  "reply": "string (<150 words)",
  "classification": "logical-flaw" | "evidence-gap" | "cognitive-bias" | "survived",
  "cognitive_trap": "string (concise trap or observed pattern name)",
  "load_bearing_assumptions": ["string", "..."],
  "missing_evidence": ["string", "..."],
  "unanswered_counters": ["string"],
  "falsification_test_48h": "string (one concrete 48-hour validation experiment)"
}`;
}

function safeParseModelJson(rawText: string): {
  reply: string;
  classification: FindingClassification;
  cognitive_trap: string;
  load_bearing_assumptions: string[];
  missing_evidence: string[];
  unanswered_counters: string[];
  falsification_test_48h: string;
} {
  const cleaned = rawText
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  const tryParse = (str: string) => {
    const obj = JSON.parse(str);
    const cls: FindingClassification =
      obj.classification === 'logical-flaw' ||
      obj.classification === 'evidence-gap' ||
      obj.classification === 'cognitive-bias' ||
      obj.classification === 'survived'
        ? obj.classification
        : 'evidence-gap';

    const assumptions = Array.isArray(obj.load_bearing_assumptions)
      ? obj.load_bearing_assumptions.map(String).filter(Boolean).slice(0, 4)
      : [];
    const evidence = Array.isArray(obj.missing_evidence)
      ? obj.missing_evidence.map(String).filter(Boolean).slice(0, 3)
      : [];
    const counters = Array.isArray(obj.unanswered_counters)
      ? obj.unanswered_counters.map(String).filter(Boolean).slice(0, 2)
      : [];

    return {
      reply: String(obj.reply || '').trim(),
      classification: cls,
      cognitive_trap: String(obj.cognitive_trap || 'Unexamined reasoning pattern'),
      load_bearing_assumptions: assumptions,
      missing_evidence: evidence,
      unanswered_counters: counters,
      falsification_test_48h: String(obj.falsification_test_48h || ''),
    };
  };

  try {
    return tryParse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return tryParse(match[0]);
      } catch {
        // fall through to plain text fallback
      }
    }
  }

  // Safe text fallback if model responded cleanly without JSON formatting
  return {
    reply: rawText.trim().slice(0, 900) || 'Re-state your central assumption with observable evidence.',
    classification: 'evidence-gap',
    cognitive_trap: 'Model response parsed from plain text fallback',
    load_bearing_assumptions: ['Inspect the premise highlighted in the latest reply.'],
    missing_evidence: ['Provide primary verifiable numbers or customer observation.'],
    unanswered_counters: ['Re-read the counter-question in the active thread.'],
    falsification_test_48h: 'Test the weakest premise directly with 3 real-world counterparties within 48 hours.',
  };
}

export async function requestLiveCritique(params: {
  apiKey: string;
  turns: ChatTurn[];
  latestInput: string;
  lens: LensId;
}): Promise<{
  reply: string;
  classification: FindingClassification;
  snapshot: CritiqueSnapshot;
}> {
  const { apiKey, turns, latestInput, lens } = params;
  const activeKey = apiKey.trim();
  const history = turns
    .filter((t) => !t.isSample)
    .map((t) => ({
      role: t.role === 'user' ? ('user' as const) : ('assistant' as const),
      content: t.text,
    }));

  const userTurnsCount = turns.filter((t) => t.role === 'user' && !t.isSample).length;
  const systemMsg = buildSystemPrompt(lens, userTurnsCount);

  let rawContent = '';

  if (activeKey) {
    const isAnthropic = activeKey.startsWith('sk-ant-');
    if (isAnthropic) {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': activeKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: 'claude-3-5-haiku-latest',
          max_tokens: 700,
          temperature: 0.45,
          system: systemMsg,
          messages: [...history, { role: 'user', content: latestInput }],
        }),
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        throw new Error(
          res.status === 401
            ? 'Invalid Anthropic API key rejected (HTTP 401).'
            : `Anthropic returned HTTP ${res.status}${errBody ? `: ${errBody.slice(0, 120)}` : ''}`
        );
      }

      const data = await res.json();
      const textBlock = Array.isArray(data?.content)
        ? data.content.find((b: { type?: string; text?: string }) => b?.type === 'text')?.text
        : '';
      rawContent = String(textBlock || '');
    } else {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${activeKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          max_tokens: 700,
          temperature: 0.45,
          messages: [
            { role: 'system', content: systemMsg },
            ...history,
            { role: 'user', content: latestInput },
          ],
        }),
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        throw new Error(
          res.status === 401
            ? 'Invalid API key rejected by provider (HTTP 401).'
            : `Provider returned HTTP ${res.status}${errBody ? `: ${errBody.slice(0, 120)}` : ''}`
        );
      }

      const data = await res.json();
      rawContent = String(data?.choices?.[0]?.message?.content || '');
    }
  } else if (CHAT_PROXY_URL.trim()) {
    const res = await fetch(CHAT_PROXY_URL.trim(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lens,
        system: systemMsg,
        messages: [...history, { role: 'user', content: latestInput }],
      }),
    });

    if (res.status === 429) {
      throw new Error('DAILY_LIMIT_REACHED');
    }

    if (!res.ok) {
      throw new Error(`Chat proxy failed (HTTP ${res.status}).`);
    }

    const data = await res.json();
    if (data?.error === 'DAILY_LIMIT_REACHED') {
      throw new Error('DAILY_LIMIT_REACHED');
    }
    rawContent =
      typeof data?.content === 'string'
        ? data.content
        : String(data?.choices?.[0]?.message?.content || data?.reply || JSON.stringify(data));
  } else {
    throw new Error('NO_KEY_OR_PROXY');
  }

  const parsed = safeParseModelJson(rawContent);
  recordMemoryObservation(parsed.cognitive_trap, parsed.reply.slice(0, 140));

  return {
    reply: parsed.reply,
    classification: parsed.classification,
    snapshot: {
      verdictStatus: parsed.classification === 'survived' ? 'survived' : 'examining',
      classification: parsed.classification,
      classificationMeaning: classificationMeaning(parsed.classification),
      cognitiveTrap: parsed.cognitive_trap,
      loadBearingAssumptions: parsed.load_bearing_assumptions,
      missingEvidence: parsed.missing_evidence,
      unansweredCounters: parsed.unanswered_counters,
      falsificationTest48h: parsed.falsification_test_48h,
    },
  };
}

export function generateHandoffPrompt(
  turns: ChatTurn[],
  snapshot: CritiqueSnapshot,
  style: PromptStyle,
  modeUsed: 'live-byo-key' | 'live-proxy' | 'sample-preview'
): string {
  const userMessages = turns.filter((t) => t.role === 'user');
  const openingThesis = userMessages[0]?.text || 'No thesis entered.';
  const clarifications =
    userMessages.length > 1
      ? userMessages
          .slice(1)
          .map((m, idx) => `- Defense ${idx + 1}: ${m.text}`)
          .join('\n')
      : '- (Initial thesis only — follow-up rounds pending.)';

  const transcript = turns
    .map(
      (t) =>
        `[${t.role === 'user' ? 'USER' : `MOCTA (${(t.lens || 'first-principles').toUpperCase()})`}] ${t.text}`
    )
    .join('\n\n');

  const directiveByStyle: Record<PromptStyle, string> = {
    execution: `### 7. INSTRUCTIONS FOR NEXT AI (EXECUTION MODE)
Continue strictly from the verified state above. Do NOT flatter the user or switch to agreeable validation:
1. Design concrete execution steps focused purely on resolving the Missing Evidence items first.
2. Operationalize the 48-hour experiment: "${snapshot.falsificationTest48h || 'Define a 48h empirical check'}".
3. Flag any hidden dependency before major spend or irreversible commitment.`,

    strategy: `### 7. INSTRUCTIONS FOR NEXT AI (STRATEGY MODE)
Act as a critical decision strategist continuing this interrogation:
1. Weigh asymmetric upside against irreversible downside given the counter-cases above.
2. Compare two rival strategic alternatives.
3. Specify clear go / no-go thresholds backed by observable customer or empirical metrics.`,

    adversarial: `### 7. INSTRUCTIONS FOR NEXT AI (DEVIL'S ADVOCATE MODE)
Continue this scrutiny rigorously without granting unverified premises:
1. Challenge the weakest argument above.
2. Demand primary verifiable proof for each missing evidence item.
3. Ask the 3 toughest domain-specific questions that remain unanswered.`,
  };

  return `# MOCTA PORTABLE INTELLIGENCE HANDOFF [AI-GENERATED BRIEF]
> Provenance: ${modeUsed} · EU AI Act Art. 50 & India IT Rules Transparency Notice: Automated dialectical summary; verify high-stakes choices independently. Not a replacement for professional advice.

## 1. Original Thesis
${openingThesis}

## 2. User's Arguments
${clarifications}

## 3. Blindspot Sheet Status
- **Status:** ${snapshot.verdictStatus === 'survived' ? 'Thesis Survived Examination' : 'Open Scrutiny'}
- **Classification:** ${classificationLabel(snapshot.classification)}
- **Cognitive Trap / Observed Pattern:** ${snapshot.cognitiveTrap}

## 4. Load-Bearing Assumptions & Missing Evidence
**Assumptions:**
${snapshot.loadBearingAssumptions.length ? snapshot.loadBearingAssumptions.map((a, i) => `${i + 1}. ${a}`).join('\n') : '- None isolated yet'}

**Missing Evidence:**
${snapshot.missingEvidence.length ? snapshot.missingEvidence.map((e) => `- ${e}`).join('\n') : '- None logged'}

## 5. Counterarguments & 48h Test
**Pending Counters:**
${snapshot.unansweredCounters.length ? snapshot.unansweredCounters.map((c) => `- ${c}`).join('\n') : '- See transcript'}

**48-Hour Falsification Experiment:**
${snapshot.falsificationTest48h || 'Not yet defined.'}

## 6. Conversation Transcript
${transcript}

${directiveByStyle[style]}
`;
}
