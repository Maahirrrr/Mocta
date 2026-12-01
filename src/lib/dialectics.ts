export type LensId = 'first-principles' | 'steelman' | 'behavioral';

export interface ChatTurn {
  id: string;
  role: 'user' | 'mocta';
  text: string;
  lens?: LensId;
  timestamp: string;
}

export interface CritiqueSnapshot {
  assumptions: string[];
  cognitiveTrap: string;
  counterCase: string;
  falsificationTest: string;
}

export type PromptStyle = 'execution' | 'strategy' | 'adversarial';

interface TopicProfile {
  label: string;
  keywords: RegExp;
  trap: string;
  assumptions: [string, string, string];
  counter: string;
  test: string;
  followUpQuestions: [string, string, string];
}

const TOPIC_PROFILES: TopicProfile[] = [
  {
    label: 'Startup / Product Bet',
    keywords: /\b(startup|saas|product|app|mvp|launch|build|founders?|market|customers?|users?|revenue|pricing|agency|business|idea|sell|clients?)\b/i,
    trap: 'Build-Before-Evidence Bias (confusing shipping code with validating painful demand)',
    assumptions: [
      'Target users feel this problem painfully enough to change existing habits today.',
      'Your proposed solution is simpler to adopt than doing nothing or keeping spreadsheets.',
      'Distribution will not become more expensive than engineering.',
    ],
    counter:
      'Most early startups do not die from missing features; they die because founders polish a solution for a problem customers only mildly tolerate. Without pre-commitments or real friction observed first-hand, building first only postpones discovering nobody cares.',
    test: 'Before writing another line of product code, pitch the raw unbuilt outcome to 5 target buyers and ask for a paid pilot, calendar slot, or refundable deposit within 48 hours.',
    followUpQuestions: [
      'Who specifically lost money, time, or sleep over this problem in the last 7 days—and what clumsy workaround are they paying for right now?',
      'If building features were outlawed for 10 days, how would you deliver the exact promise manually to your first 3 customers?',
      'Suppose 80% of people politely praise your idea but zero pull out a card. What concrete signal tells you to kill or pivot it?',
    ],
  },
  {
    label: 'Career / Life Transition',
    keywords: /\b(job|quit|leave|career|college|degree|relocate|move|offer|salary|switch|role|work|burnout|safe|risk|path)\b/i,
    trap: 'False Dichotomy & Novelty Escape (framing staying vs jumping as the only two moves)',
    assumptions: [
      'Your dissatisfaction comes from the container itself rather than an unresolved habit you will carry anywhere.',
      'Burned runway or reputational cost is easily reversible within six months.',
      'Momentum in the new path will naturally sustain motivation once novelty wears off.',
    ],
    counter:
      'Sudden exits often disguise emotional fatigue as bold clarity. If you have not stress-tested the new direction under real boredom, constraint, or rejection while still supported, leaving does not buy freedom—it just swaps quiet friction for existential pressure.',
    test: 'Run a 7-day shadow constraint: wake up at the same hour, ship the core deliverable of the "after" life every day for a week without quitting your current anchor, and track output honestly.',
    followUpQuestions: [
      'Are you genuinely drawn toward the concrete daily grind of the new path, or are you primarily trying to escape the politics/boredom of the current one?',
      'In the worst plausible 12-month scenario, what irreversibly breaks—savings, dependents, craft skill—and how do you cap that downside beforehand?',
      'If an impartial friend described your hesitation right now without your rationalizations, what fear would they name?',
    ],
  },
  {
    label: 'Belief / Ethics / Philosophy',
    keywords: /\b(think|believe|truth|meaning|ai|philosophy|conscious|ethics|moral|free will|society|future|purpose|value|wrong|right|happiness|art|human)\b/i,
    trap: 'Conceptual Reification & Is-Ought Leap (treating an intuitive definition as objective fact)',
    assumptions: [
      'Key terms in your claim mean the exact same thing across different contexts and observers.',
      'Observing that something tends to happen implies that it ought to stay that way or defines its essence.',
      'No simpler non-metaphysical explanation accounts for the intuition you feel.',
    ],
    counter:
      'Strong philosophical convictions often feel foundational only because opposing definitions were ruled out unconsciously before inquiry began. Until you state exact conditions under which you would change your mind, your position behaves more like identity than reasoned knowledge.',
    test: 'Write the strongest 120-word argument *against* your own premise that a sincere proponent would endorse, then locate the exact sentence where your view differs.',
    followUpQuestions: [
      'Define your central term operationally: what concrete observable difference exists in the world if your thesis is true versus false?',
      'Which part of this conclusion rests on empirical reality, and which part rests purely on a value preference you chose beforehand?',
      'What single piece of evidence or logical flaw, if demonstrated tomorrow, would actually compel you to abandon this view?',
    ],
  },
];

const FALLBACK_PROFILE: TopicProfile = {
  label: 'General Thesis / Decision',
  keywords: /.*/,
  trap: 'Confirmation Framing (asking for validation around one preferred conclusion)',
  assumptions: [
    'Your current framing captures the real root bottleneck rather than a visible symptom.',
    'The upside outweighs hidden second-order time and opportunity costs.',
    'You have tested at least one credible alternative with equal seriousness.',
  ],
  counter:
    'Almost any hypothesis looks coherent inside its own vocabulary. When stakes feel urgent, minds narrow down to a single storyline and underestimate base rates, execution drag, and second-order effects that contradict what feels intuitive.',
  test: 'Define one measurable observation or 48-hour experiment that would disconfirm your favorite explanation if it fails.',
  followUpQuestions: [
    'What is the single unspoken assumption underneath your claim that—if wrong—collapses the entire argument?',
    'What serious alternative have you dismissed quickly, and what would have to be true for that rival option to win?',
    'If you are solving the wrong problem entirely, what might the downstream symptom be hiding?',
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
  if (cleaned.length <= 78) return `"${cleaned}"`;
  return `"${cleaned.slice(0, 75).trim()}..."`;
}

export function buildInitialSnapshot(thesis: string): CritiqueSnapshot {
  const profile = selectProfile(thesis);
  return {
    assumptions: [...profile.assumptions],
    cognitiveTrap: profile.trap,
    counterCase: profile.counter,
    falsificationTest: profile.test,
  };
}

export function evaluateLocalReply(
  turns: ChatTurn[],
  latestInput: string,
  lens: LensId
): { reply: string; snapshot: CritiqueSnapshot } {
  const userTurns = turns.filter((t) => t.role === 'user');
  const fullContext = [...userTurns.map((t) => t.text), latestInput].join(' ');
  const profile = selectProfile(fullContext);
  const phrase = extractCorePhrase(latestInput);
  const turnIndex = userTurns.length; // 0 for initial thesis, 1+ for follow-ups

  const isVague =
    latestInput.trim().split(/\s+/).length < 7 ||
    /\b(feels? right|maybe|kind of|just think|everyone|obviously|trust me|not sure)\b/i.test(
      latestInput
    );

  const lensPrefix: Record<LensId, string> = {
    'first-principles': 'First-Principles Interrogation',
    steelman: 'Steelman Counter-Case',
    behavioral: 'Behavioral Mirror',
  };

  let reply = '';

  if (turnIndex === 0) {
    if (lens === 'steelman') {
      reply = `[${lensPrefix[lens]}] Look closely at ${phrase}.\n\nStrongest case against you: ${profile.counter}\n\nBefore I accept your premise, answer this: ${profile.followUpQuestions[0]}`;
    } else if (lens === 'behavioral') {
      reply = `[${lensPrefix[lens]}] Under the surface of ${phrase}, notice the likely trap: ${profile.trap}.\n\nHidden risk: we often disguise comfort or impatience as cold logic.\n\nAnswer plainly: ${profile.followUpQuestions[2]}`;
    } else {
      reply = `[${lensPrefix[lens]}] Stripping ${phrase} to its load-bearing premise:\n\nIf it fails, it will likely fail on one hidden assumption: "${profile.assumptions[0]}"\n\nChallenge: ${profile.followUpQuestions[0]}`;
    }
  } else if (isVague) {
    reply = `You just gave a high-level intuition (${phrase}) instead of falsifiable evidence. Notice how easy it is to sound right while staying abstract.\n\nPin it down concretely: ${
      profile.followUpQuestions[turnIndex % profile.followUpQuestions.length]
    }`;
  } else if (turnIndex === 1) {
    reply = `Good—that sharpens the tension around ${phrase}.\n\nNow test the opposite flank: ${profile.followUpQuestions[1]}\n\n(Your next answer will feed directly into the portable AI handoff brief when you click End Convo.)`;
  } else {
    reply = `Taking ${phrase} together with your opening premise narrows this down to a concrete bet.\n\nRemaining blindspot to check: "${profile.assumptions[2]}"\n\nRecommended 48h test: ${profile.test}\n\nYou can probe further here, switch lenses, or click **End Convo** to compile this full dialectic into a structured prompt for any external AI.`;
  }

  const snapshot: CritiqueSnapshot = {
    assumptions: [
      profile.assumptions[0],
      turnIndex > 0 ? `User defense tested: ${phrase}` : profile.assumptions[1],
      profile.assumptions[2],
    ],
    cognitiveTrap: isVague
      ? 'Abstraction Shield (answering concrete risk with general reassurance)'
      : profile.trap,
    counterCase: profile.counter,
    falsificationTest: profile.test,
  };

  return { reply, snapshot };
}

export async function runRemoteCritique(
  apiKey: string,
  turns: ChatTurn[],
  latestInput: string,
  lens: LensId
): Promise<{ reply: string; snapshot: CritiqueSnapshot }> {
  const history = turns
    .map((t) => `${t.role === 'user' ? 'User' : 'Mocta'}: ${t.text}`)
    .join('\n\n');

  const systemPrompt = `You are Mocta, an anti-yes-man philosophical & behavioral UX critic trained in dialectics, epistemology, and behavioral psychology.
NEVER flatter the user or agree easily. Expose unstated assumptions, surface cognitive biases (sunk cost, confirmation bias, status mimicry, abstraction shield), steelman the strongest opposing view, and ask sharp, concise Socratic questions. Keep replies focused (under 140 words) and tailored to the user's exact words.`;

  const userPrompt = `Active lens: ${lens}
Conversation so far:
${history || '(New session)'}

Latest user input:
${latestInput}

Respond with strict JSON only (no markdown fences) with keys:
- "reply": string (sharp interrogation response referencing user specifics + 1 clear question)
- "assumptions": array of 3 concise strings
- "cognitiveTrap": string (1 sharp bias/trap name + explanation)
- "counterCase": string (2 sentence steelman opposing argument)
- "falsificationTest": string (1 concrete 48-hour action to prove/disprove the thesis)`;

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey.trim()}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0.4,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`API error (${res.status})`);
  }

  const data = await res.json();
  const raw = String(data?.choices?.[0]?.message?.content || '')
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const parsed = JSON.parse(raw);

  return {
    reply: String(parsed.reply || ''),
    snapshot: {
      assumptions: Array.isArray(parsed.assumptions)
        ? parsed.assumptions.slice(0, 3).map(String)
        : buildInitialSnapshot(latestInput).assumptions,
      cognitiveTrap: String(parsed.cognitiveTrap || 'Unverified premise'),
      counterCase: String(parsed.counterCase || ''),
      falsificationTest: String(parsed.falsificationTest || ''),
    },
  };
}

export function generateHandoffPrompt(
  turns: ChatTurn[],
  snapshot: CritiqueSnapshot,
  style: PromptStyle
): string {
  const userMessages = turns.filter((t) => t.role === 'user');
  const openingThesis = userMessages[0]?.text || 'No thesis entered yet.';
  const clarifications =
    userMessages.length > 1
      ? userMessages
          .slice(1)
          .map((m, idx) => `- Clarification ${idx + 1}: ${m.text}`)
          .join('\n')
      : '- (Initial thesis only — user has not yet answered follow-up defense rounds.)';

  const transcript = turns
    .map(
      (t) =>
        `[${t.role === 'user' ? 'USER' : `MOCTA (${(t.lens || 'first-principles').toUpperCase()})`}] ${t.text}`
    )
    .join('\n\n');

  const directiveByStyle: Record<PromptStyle, string> = {
    execution: `### ROLE & OBJECTIVE FOR NEXT AI
Act as a rigorous philosophical & product co-strategist picking up directly from the verified conclusions above.
DO NOT revert to sycophancy or polite praise. Specifically:
1. Build an execution roadmap or decision tree anchored strictly on resolving the unverified assumptions above.
2. Design the smallest concrete 48-hour validation experiment around: "${snapshot.falsificationTest}".
3. Before recommending any heavy build or irreversible commitment, highlight where our reasoning could still break.`,

    strategy: `### ROLE & OBJECTIVE FOR NEXT AI
Act as a senior decision theorist and market strategist continuing this Mocta dialectic.
DO NOT restate shallow consensus. Use the transcript above to:
1. Weigh the asymmetric upside vs irreversible downside of the user's position.
2. Propose two rival strategic alternatives that directly address the Steelman Counter-Case.
3. Give clear go / no-go decision criteria with measurable thresholds.`,

    adversarial: `### ROLE & OBJECTIVE FOR NEXT AI
Act as an uncompromising Socratic Devil's Advocate continuing this Mocta interrogation.
Treat every user statement in the transcript as guilty until substantiated by observable evidence:
1. Attack the weakest clarification the user provided above.
2. Expose any blindspots not yet resolved between the Thesis and the Cognitive Trap ("${snapshot.cognitiveTrap}").
3. Ask the 3 hardest questions that would make a domain expert hesitate before backing this plan.`,
  };

  return `# PORTABLE CONTEXT BRIEF (GENERATED BY MOCTA)

## 1. Core Thesis / Dilemma Under Test
${openingThesis}

## 2. User Clarifications & Defenses Raised
${clarifications}

## 3. Dialectical Findings & Exposed Blindspots
- **Primary Cognitive / Logical Risk:** ${snapshot.cognitiveTrap}
- **Load-Bearing Assumptions:**
${snapshot.assumptions.map((a, i) => `  ${i + 1}. ${a}`).join('\n')}
- **Steelman Counter-Case:** ${snapshot.counterCase}
- **Agreed Falsification Experiment:** ${snapshot.falsificationTest}

## 4. Full Session Discussion Log
${transcript}

${directiveByStyle[style]}
`;
}
