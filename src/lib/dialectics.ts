export type LensId = 'first-principles' | 'steelman' | 'behavioral' | 'dialectics';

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
}

export interface CritiqueSnapshot {
  verdictStatus: 'examining' | 'survived';
  classification: FindingClassification;
  classificationMeaning: string;
  observedPattern: string;
  assumptions: string[];
  missingEvidence: string[];
  unansweredCounters: string[];
  openQuestions: string[];
  counterCase: string;
  falsificationTest: string;
}

export type PromptStyle = 'execution' | 'strategy' | 'adversarial';

export interface MemoryPattern {
  id: string;
  theme: string;
  observation: string;
  occurrences: number;
  lastSeen: string;
}

const MEMORY_STORAGE_KEY = 'mocta_anti_reset_memory_v1';
const CONSENT_STORAGE_KEY = 'mocta_memory_consent_v1';

interface TopicProfile {
  id: string;
  label: string;
  patternTheme: string;
  keywords: RegExp;
  defaultClassification: Exclude<FindingClassification, 'survived'>;
  observedPattern: string;
  assumptions: [string, string, string];
  missingEvidence: [string, string];
  unansweredCounters: [string, string];
  counter: string;
  test: string;
  openQuestions: [string, string, string];
}

const TOPIC_PROFILES: TopicProfile[] = [
  {
    id: 'founder-growth',
    label: 'Startup / Product Bet',
    patternTheme: 'Distribution-after-build assumption',
    keywords: /\b(startup|saas|product|app|mvp|launch|build|founders?|market|customers?|users?|revenue|pricing|agency|business|idea|sell|clients?|organic|marketing|growth)\b/i,
    defaultClassification: 'evidence-gap',
    observedPattern:
      'Framing product quality or interface polish as a substitute for proven acquisition channels (observed reasoning pattern, not a psychological diagnosis).',
    assumptions: [
      'Target buyers feel sufficient urgency to switch away from current workarounds now.',
      'Distribution happens organically without paid spend, outbound sales, or channel partnerships.',
      'Margin and willingness-to-pay sustain customer acquisition over time.',
    ],
    missingEvidence: [
      'Verifiable interviews or pre-commitments (paid pilots, deposits, LOIs) from non-friends.',
      'Observed acquisition path showing how the first 20 independent users discover the product.',
    ],
    unansweredCounters: [
      'Why have buyers not already solved this with a simpler manual workflow or existing tool?',
      'What forces a prospect to notice an unknown product without active outbound distribution?',
    ],
    counter:
      'Strong interfaces reduce friction after arrival; they rarely manufacture demand on their own. Without direct evidence of active customer search or paid urgency, pre-launch building risks perfecting software nobody wakes up searching for.',
    test: 'Before building further features, put a concrete scope or paid pilot offer in front of 5 target buyers and track how many book or pay within 72 hours.',
    openQuestions: [
      'Which concrete buyers lost money or critical hours over this problem in the last 7 days?',
      'How will the first 20 strangers discover this product if organic word-of-mouth stays near zero for 90 days?',
      'What measurable threshold tells you to pivot the offer?',
    ],
  },
  {
    id: 'investing-value',
    label: 'Investing / Capital Allocation',
    patternTheme: 'Consensus-discounting assumption',
    keywords: /\b(invest|stock|company|valuation|undervalued|equity|market|share|revenue|moat|portfolio|buy|capital|round|fund|irr)\b/i,
    defaultClassification: 'logical-flaw',
    observedPattern:
      'Concluding mispricing before establishing what the market is already pricing in (observed reasoning pattern, not a clinical diagnosis).',
    assumptions: [
      'Current valuation reflects market ignorance rather than a real structural headwind you discounted.',
      'Capital efficiency and management execution will hold across the holding horizon.',
      'Opportunity cost against liquid benchmarks justifies concentration risk.',
    ],
    missingEvidence: [
      'Explicit bull vs bear sensitivity table identifying where your unit economics diverge from consensus.',
      'Primary disconfirming check: customers, suppliers, or churn trajectories contradicting the bull thesis.',
    ],
    unansweredCounters: [
      'Who is on the other side of this trade right now, and what valid risk do they see that you dismissed?',
      'What operational deterioration would invalidate your margin of safety?',
    ],
    counter:
      'An asset appearing optically cheap relative to past highs is often reflecting real structural compression in moat durability, capital intensity, or pricing power rather than temporary sentiment.',
    test: 'Write the sharpest 150-word short-seller memo against your position using public filings and identify one disconfirming metric to track next quarter.',
    openQuestions: [
      'What concrete market fear could prove right rather than irrational?',
      'What pre-committed exit criterion overrides conviction if fundamentals slip?',
      'Is your thesis reliant on multiple expansion alone?',
    ],
  },
  {
    id: 'career-decision',
    label: 'Career / Life Transition',
    patternTheme: 'Binary container framing',
    keywords: /\b(job|quit|leave|career|college|degree|relocate|move|offer|salary|switch|role|work|burnout|safe|risk|path|resign)\b/i,
    defaultClassification: 'logical-flaw',
    observedPattern:
      'Treating a complex transition as an all-or-nothing binary between enduring dissatisfaction or burning current bridges (observed reasoning pattern).',
    assumptions: [
      'Discontent stems purely from your current role rather than habits that persist anywhere.',
      'Downside runway and skill compounding stay intact over 12 worst-case months.',
      'Staged validation before quitting is genuinely impossible under current hours.',
    ],
    missingEvidence: [
      'Concrete financial runway calculation covering 12 months at zero new income.',
      'Real proof of execution output shipped nights/weekends under non-ideal conditions.',
    ],
    unansweredCounters: [
      'Can you test 70% of the target life inside a 30-day constraint before surrendering steady cashflow?',
      'Which irreversible downside are you exposing yourself to unnecessarily?',
    ],
    counter:
      'Exhaustion often masquerades as strategic clarity. Leaving a stable platform before stress-testing the alternate craft under real boredom and rejection merely shifts external friction into financial pressure.',
    test: 'Run a 14-day shadow sprint without resigning: ship the actual core output of the next chapter on a strict schedule and measure energy + concrete external traction.',
    openQuestions: [
      'What concrete signal proves you are running toward something rather than away from friction?',
      'What hard downside floor triggers a course correction?',
      'Which intermediate test reduces risk before an irreversible exit?',
    ],
  },
  {
    id: 'philosophy-epistemic',
    label: 'Philosophy / Critical Claim',
    patternTheme: 'Definitional / Is-Ought leap',
    keywords: /\b(think|believe|truth|meaning|ai|philosophy|conscious|ethics|moral|free will|society|future|purpose|value|wrong|right|reason|logic|epistem)\b/i,
    defaultClassification: 'logical-flaw',
    observedPattern:
      'Treating a normative intuition or contested definition as a deductive fact (observed reasoning pattern, not a psychological diagnosis).',
    assumptions: [
      'Central terms in the claim hold steady across opposing frameworks without ambiguity.',
      'Descriptive observation entails prescriptive obligation ("is" implies "ought").',
      'Competing non-obvious explanations have been weighed symmetrically.',
    ],
    missingEvidence: [
      'Operational definition specifying what observable state differs if the thesis fails.',
      'Direct engagement with the strongest academic or empirical counter-example.',
    ],
    unansweredCounters: [
      'If two rational observers hold identical empirical facts, where precisely do values diverge?',
      'What hypothetical discovery would falsify or revise your position?',
    ],
    counter:
      'Philosophical theses often look airtight precisely because contested premises were baked into the starting vocabulary. Unless you specify conditions that would revise the view, it acts more like stance than inquiry.',
    test: 'Draft the strongest counter-thesis your philosophical opponent would fully sign off on, then isolate the exact premise where your paths diverge.',
    openQuestions: [
      'Which central term in your thesis carries hidden ambiguity?',
      'What factual observation could settle the empirical half of this disagreement?',
      'Are you arguing what is true or what ought to matter?',
    ],
  },
];

const FALLBACK_PROFILE: TopicProfile = {
  id: 'general',
  label: 'General Thesis / Strategy',
  patternTheme: 'Single-frame conviction',
  keywords: /.*/,
  defaultClassification: 'evidence-gap',
  observedPattern:
    'Evaluating one preferred explanation before testing competing hypotheses or base rates (observed reasoning pattern, not a diagnosis).',
  assumptions: [
    'Your framing addresses the root constraint rather than a visible surface symptom.',
    'Execution upside outweighs hidden opportunity cost and second-order drag.',
    'Rival explanations cannot account for the same facts more simply.',
  ],
  missingEvidence: [
    'Concrete falsifiable observations independent of personal intuition.',
    'Base-rate comparisons or prior counter-examples from similar contexts.',
  ],
  unansweredCounters: [
    'What serious rival thesis fits the exact same data with fewer assumptions?',
    'What breaks your timeline if a secondary dependency fails?',
  ],
  counter:
    'Almost any explanation feels internally coherent inside its own framing. Without weighing rival explanations symmetrically and pre-defining failure thresholds, confidence tends to outrun evidence.',
  test: 'Identify the weakest link in your chain of reasoning and design one low-cost observation within 72 hours that fails if your thesis is wrong.',
  openQuestions: [
    'Which premise must hold 100% true or the entire plan collapses?',
    'What credible alternative have you dismissed without testing?',
    'What single observable test would change your mind?',
  ],
};

function selectProfile(text: string): TopicProfile {
  for (const prof of TOPIC_PROFILES) {
    if (prof.keywords.test(text)) return prof;
  }
  return FALLBACK_PROFILE;
}

function extractCorePhrase(text: string): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= 76) return `"${cleaned}"`;
  return `"${cleaned.slice(0, 73).trim()}..."`;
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
      return 'Survived examination';
  }
}

export function classificationMeaning(c: FindingClassification): string {
  switch (c) {
    case 'logical-flaw':
      return 'An argument conclusion does not follow cleanly from its premises.';
    case 'evidence-gap':
      return 'A claim has not yet been backed by sufficient verifiable evidence.';
    case 'cognitive-bias':
      return 'A possible systematic distortion observed in reasoning (not a clinical or psychological diagnosis).';
    case 'survived':
      return 'Your core thesis withstood adversarial questioning with defined residual uncertainty.';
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
    // ignore storage quota / privacy mode restrictions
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

function recordConsentedPattern(profile: TopicProfile): MemoryPattern[] {
  if (!getMemoryConsent()) return [];
  const existing = loadMemoryPatterns();
  const idx = existing.findIndex((p) => p.id === profile.id);
  const nowStr = new Date().toISOString().slice(0, 10);
  if (idx >= 0) {
    existing[idx] = {
      ...existing[idx],
      occurrences: existing[idx].occurrences + 1,
      lastSeen: nowStr,
    };
  } else {
    existing.unshift({
      id: profile.id,
      theme: profile.patternTheme,
      observation: profile.observedPattern,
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

export function buildInitialSnapshot(thesis: string): CritiqueSnapshot {
  const profile = selectProfile(thesis);
  return {
    verdictStatus: 'examining',
    classification: profile.defaultClassification,
    classificationMeaning: classificationMeaning(profile.defaultClassification),
    observedPattern: profile.observedPattern,
    assumptions: [...profile.assumptions],
    missingEvidence: [...profile.missingEvidence],
    unansweredCounters: [...profile.unansweredCounters],
    openQuestions: [...profile.openQuestions],
    counterCase: profile.counter,
    falsificationTest: profile.test,
  };
}

/**
 * Checks whether the user provided genuine falsifiable defense (concrete metrics/evidence +
 * acknowledgement of downside or explicit falsification rule) so MOCTA refuses to force disagreement.
 */
function hasSubstantiveDefense(turns: ChatTurn[], latestInput: string): boolean {
  const userTurns = turns.filter((t) => t.role === 'user');
  const combined = [...userTurns.map((t) => t.text), latestInput].join(' ');
  const hasConcreteNumbers = /\b\d+\b|\$|₹|%/.test(combined);
  const hasRealActionOrEvidence =
    /\b(paid|signed|deposit|interviewed|tested|customer|revenue|cohort|pilot|pilots|churn|retention|contract|pre-sold|cac|ltv|margin|runway|months|renew)\b/i.test(
      combined
    );
  const acknowledgesRiskOrFalsification =
    /\b(if it fails|if under|falsification|pivot|wrong|risk|downside|however|threshold|stop|kill|uncertainty|limit)\b/i.test(
      combined
    );
  const wordCount = latestInput.trim().split(/\s+/).length;
  return wordCount >= 10 && hasConcreteNumbers && hasRealActionOrEvidence && acknowledgesRiskOrFalsification;
}

export function evaluateLocalReply(
  turns: ChatTurn[],
  latestInput: string,
  lens: LensId
): {
  reply: string;
  classification: FindingClassification;
  snapshot: CritiqueSnapshot;
  updatedPatterns?: MemoryPattern[];
} {
  const userTurns = turns.filter((t) => t.role === 'user');
  const fullContext = [...userTurns.map((t) => t.text), latestInput].join(' ');
  const profile = selectProfile(fullContext);
  const phrase = extractCorePhrase(latestInput);
  const turnIndex = userTurns.length;

  const isVague =
    latestInput.trim().split(/\s+/).length < 7 ||
    /\b(feels? right|maybe|kind of|just think|everyone|obviously|trust me|not sure|people will love)\b/i.test(
      latestInput
    );

  // Record observed pattern only if user opted in
  const updatedPatterns = turnIndex === 0 ? recordConsentedPattern(profile) : loadMemoryPatterns();
  const recurringNote =
    turnIndex === 0 && updatedPatterns.find((p) => p.id === profile.id && p.occurrences > 1)
      ? `\n\n[Anti-Reset Memory Note — Opt-in Pattern]: Across ${
          updatedPatterns.find((p) => p.id === profile.id)?.occurrences
        } saved local sessions, this matches "${profile.patternTheme}" — verify whether familiarity is nudging you toward the same assumption.`
      : '';

  // Refuse to manufacture fake disagreement when user brings concrete evidence + falsification threshold
  if (hasSubstantiveDefense(turns, latestInput)) {
    const survivedReply = `Your thesis survived this examination. Here is the remaining uncertainty.\n\nYou backed ${phrase} with concrete evidence and named an explicit risk/falsification boundary—so manufactured counter-arguing would add noise rather than rigor.\n\nRemaining uncertainty to watch: ${profile.assumptions[2]}\n\nRecommended check: ${profile.test}\n\nClick **End Convo** whenever you are ready to export the verified brief to another AI.`;

    return {
      reply: survivedReply,
      classification: 'survived',
      updatedPatterns,
      snapshot: {
        verdictStatus: 'survived',
        classification: 'survived',
        classificationMeaning: classificationMeaning('survived'),
        observedPattern: 'Evidence-grounded defense with stated downside boundary.',
        assumptions: [
          `Verified focus: ${phrase}`,
          profile.assumptions[1],
          `Remaining uncertainty: ${profile.assumptions[2]}`,
        ],
        missingEvidence: [
          'Real-world execution tracking past initial early adopters.',
          profile.missingEvidence[1],
        ],
        unansweredCounters: [profile.unansweredCounters[1]],
        openQuestions: [profile.openQuestions[2]],
        counterCase: profile.counter,
        falsificationTest: profile.test,
      },
    };
  }

  let classification: Exclude<FindingClassification, 'survived'> = profile.defaultClassification;
  if (lens === 'behavioral' || isVague) {
    classification = 'cognitive-bias';
  } else if (lens === 'first-principles' || lens === 'dialectics') {
    classification = profile.defaultClassification === 'evidence-gap' && turnIndex > 0 ? 'logical-flaw' : profile.defaultClassification;
  } else if (lens === 'steelman') {
    classification = 'evidence-gap';
  }

  let reply = '';
  const engineTitle: Record<LensId, string> = {
    'first-principles': 'First-Principles Engine',
    steelman: 'Steelman Engine',
    behavioral: 'Behavioral Psychology Engine',
    dialectics: 'Dialectics Engine',
  };

  if (turnIndex === 0) {
    if (lens === 'steelman') {
      reply = `[${engineTitle[lens]} · ${classificationLabel(classification)}]\nStrongest counter-argument against ${phrase}:\n${profile.counter}\n\nDirect question: ${profile.openQuestions[0]}${recurringNote}`;
    } else if (lens === 'behavioral') {
      reply = `[${engineTitle[lens]} · ${classificationLabel(classification)}]\n${profile.observedPattern}\n\nExamine whether preference or discomfort is steering ${phrase}.\n\nQuestion to clarify: ${profile.openQuestions[2]}${recurringNote}`;
    } else if (lens === 'dialectics') {
      reply = `[${engineTitle[lens]} · ${classificationLabel(classification)}]\nNotice where terms and supporting evidence could diverge inside ${phrase}.\n\nUnanswered tension: ${profile.unansweredCounters[0]}\n\nDefend with specifics: ${profile.openQuestions[0]}${recurringNote}`;
    } else {
      reply = `[${engineTitle[lens]} · ${classificationLabel(classification)}]\nBreaking ${phrase} down to its load-bearing premise:\nIf it stalls, it likely stalls on: "${profile.assumptions[0]}"\n\nAnswer cleanly with observable evidence: ${profile.openQuestions[0]}${recurringNote}`;
    }
  } else if (isVague) {
    reply = `[${engineTitle[lens]} · ${classificationLabel('evidence-gap')}]\nYour response ${phrase} relies on broad intuition rather than measurable facts.\n\nName specifics (real numbers, buyer commitments, or exact failure conditions): ${
      profile.openQuestions[turnIndex % profile.openQuestions.length]
    }`;
  } else {
    reply = `[${engineTitle[lens]} · ${classificationLabel(classification)}]\nThat sharpens part of the picture around ${phrase}, while leaving a concrete flank exposed:\n\n"${profile.unansweredCounters[turnIndex % profile.unansweredCounters.length]}"\n\nInclude concrete numbers plus your falsification rule—if the defense holds, your thesis passes examination. Or click **End Convo** to export this discussion now.`;
  }

  const snapshot: CritiqueSnapshot = {
    verdictStatus: 'examining',
    classification,
    classificationMeaning: classificationMeaning(classification),
    observedPattern: isVague
      ? 'Abstraction shield: answering risk questions with generalized reassurance (observed pattern, not diagnosis).'
      : profile.observedPattern,
    assumptions: [
      profile.assumptions[0],
      turnIndex > 0 ? `User position examined: ${phrase}` : profile.assumptions[1],
      profile.assumptions[2],
    ],
    missingEvidence: [...profile.missingEvidence],
    unansweredCounters: [...profile.unansweredCounters],
    openQuestions: [...profile.openQuestions],
    counterCase: profile.counter,
    falsificationTest: profile.test,
  };

  return { reply, classification, snapshot, updatedPatterns };
}

export async function runRemoteCritique(
  apiKey: string,
  turns: ChatTurn[],
  latestInput: string,
  lens: LensId
): Promise<{
  reply: string;
  classification: FindingClassification;
  snapshot: CritiqueSnapshot;
}> {
  const history = turns
    .map((t) => `${t.role === 'user' ? 'User' : 'MOCTA'}: ${t.text}`)
    .join('\n\n');

  const systemPrompt = `You are MOCTA, a dialectical thinking sparring partner grounded in First-Principles, Steelmanning, Dialectics, and Behavioral Reasoning.
Rules:
1. Classify issues strictly as one of: "logical-flaw" (conclusion does not follow), "evidence-gap" (unsupported claim), "cognitive-bias" (observed systematic distortion—explicitly NOT a clinical/psychological diagnosis), or "survived".
2. NEVER force fake disagreement. If the user provides specific concrete evidence, numbers, and explicit downside/falsification criteria, return classification "survived" and begin your reply with "Your thesis survived this examination. Here is the remaining uncertainty."
3. Never flatter or agree casually. Ask concrete, answerable questions under 145 words.`;

  const userPrompt = `Engine: ${lens}
Transcript:
${history || '(Opening thesis)'}

Latest user input:
${latestInput}

Respond in strict JSON only (no markdown fences) with keys:
- "reply": string
- "classification": "logical-flaw" | "evidence-gap" | "cognitive-bias" | "survived"
- "observedPattern": string (note observed behavior is NOT a diagnosis)
- "assumptions": array of 3 strings
- "missingEvidence": array of 2 strings
- "unansweredCounters": array of 2 strings
- "openQuestions": array of 2 strings
- "counterCase": string
- "falsificationTest": string`;

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey.trim()}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0.35,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`Provider HTTP ${res.status}`);
  }

  const data = await res.json();
  const raw = String(data?.choices?.[0]?.message?.content || '')
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const parsed = JSON.parse(raw);

  const cls: FindingClassification =
    parsed.classification === 'logical-flaw' ||
    parsed.classification === 'evidence-gap' ||
    parsed.classification === 'cognitive-bias' ||
    parsed.classification === 'survived'
      ? parsed.classification
      : 'evidence-gap';

  const fallback = buildInitialSnapshot(latestInput);
  return {
    reply: String(parsed.reply || ''),
    classification: cls,
    snapshot: {
      verdictStatus: cls === 'survived' ? 'survived' : 'examining',
      classification: cls,
      classificationMeaning: classificationMeaning(cls),
      observedPattern: String(parsed.observedPattern || fallback.observedPattern),
      assumptions: Array.isArray(parsed.assumptions)
        ? parsed.assumptions.slice(0, 3).map(String)
        : fallback.assumptions,
      missingEvidence: Array.isArray(parsed.missingEvidence)
        ? parsed.missingEvidence.slice(0, 2).map(String)
        : fallback.missingEvidence,
      unansweredCounters: Array.isArray(parsed.unansweredCounters)
        ? parsed.unansweredCounters.slice(0, 2).map(String)
        : fallback.unansweredCounters,
      openQuestions: Array.isArray(parsed.openQuestions)
        ? parsed.openQuestions.slice(0, 3).map(String)
        : fallback.openQuestions,
      counterCase: String(parsed.counterCase || fallback.counterCase),
      falsificationTest: String(parsed.falsificationTest || fallback.falsificationTest),
    },
  };
}

export function generateHandoffPrompt(
  turns: ChatTurn[],
  snapshot: CritiqueSnapshot,
  style: PromptStyle,
  modeUsed: 'local-heuristic' | 'byo-api'
): string {
  const userMessages = turns.filter((t) => t.role === 'user');
  const openingThesis = userMessages[0]?.text || 'No thesis entered.';
  const clarifications =
    userMessages.length > 1
      ? userMessages
          .slice(1)
          .map((m, idx) => `- Defense ${idx + 1}: ${m.text}`)
          .join('\n')
      : '- (Initial thesis only — follow-up rounds not yet answered.)';

  const transcript = turns
    .map(
      (t) =>
        `[${t.role === 'user' ? 'USER' : `MOCTA (${(t.lens || 'first-principles').toUpperCase()})`}] ${t.text}`
    )
    .join('\n\n');

  const directiveByStyle: Record<PromptStyle, string> = {
    execution: `### 8. INSTRUCTIONS FOR THE NEXT AI (EXECUTION MODE)
Continue strictly from the verified state above. DO NOT flatter the user or revert to default agreeableness:
1. Build an action sequence strictly around closing the Missing Evidence items above before heavy expenditure.
2. Operationalize the Recommended Experiment: "${snapshot.falsificationTest}".
3. Address Unresolved Questions directly and flag any step where premises could still break.`,

    strategy: `### 8. INSTRUCTIONS FOR THE NEXT AI (STRATEGY MODE)
Continue as an uncompromising decision theorist. Use the Portable Brief above to:
1. Evaluate asymmetric upside vs irreversible downside given the Strongest Counterargument.
2. Outline two competing strategic paths that satisfy the Missing Evidence gaps.
3. Define clear quantitative go / no-go criteria before further commitment.`,

    adversarial: `### 8. INSTRUCTIONS FOR THE NEXT AI (DEVIL'S ADVOCATE MODE)
Continue this MOCTA interrogation ruthlessly. Do not grant benefit of the doubt on unverified claims:
1. Target the weakest point inside the User's Arguments above.
2. Demand primary empirical evidence for every Missing Evidence bullet.
3. Ask the 3 sharpest questions an informed skeptic or investor would press on first.`,
  };

  return `# MOCTA PORTABLE INTELLIGENCE HANDOFF [AI-GENERATED BRIEF]
> Provenance Metadata: Synthesized by MOCTA (${modeUsed === 'byo-api' ? 'User BYO LLM Session' : 'Browser Dialectical Engine'}). EU AI Act Art. 50 & India IT Rules (SGI) Transparency Notice: Verify critical business, legal, financial, or personal decisions independently; observed reasoning notes are non-clinical.

## 1. Original Thesis
${openingThesis}

## 2. User's Arguments & Clarifications
${clarifications}

## 3. Classification & Current Examination Status
- **Status:** ${snapshot.verdictStatus === 'survived' ? 'Thesis Survived Examination (with residual uncertainty)' : 'Open Examination'}
- **Classification:** ${classificationLabel(snapshot.classification)} — ${snapshot.classificationMeaning}
- **Observed Pattern:** ${snapshot.observedPattern}

## 4. Exposed Assumptions & Missing Evidence
**Load-Bearing Assumptions:**
${snapshot.assumptions.map((a, i) => `${i + 1}. ${a}`).join('\n')}

**Evidence Still Missing:**
${snapshot.missingEvidence.map((e, i) => `- ${e}`).join('\n')}

## 5. Strongest Counterarguments & Unanswered Points
**Steelman Counter-Case:**
${snapshot.counterCase}

**Counterarguments Not Yet Answered:**
${snapshot.unansweredCounters.map((c) => `- ${c}`).join('\n')}

## 6. Recommended Validation Experiment & Unresolved Questions
- **Recommended Experiment:** ${snapshot.falsificationTest}
- **Questions Requiring Investigation:**
${snapshot.openQuestions.map((q) => `- ${q}`).join('\n')}

## 7. Complete Session Transcript
${transcript}

${directiveByStyle[style]}
`;
}
