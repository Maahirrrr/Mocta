import { detectIntent, UserIntent } from './intent';
import {
  AVAILABLE_MODELS,
  DEFAULT_WORKSPACE_SETTINGS,
  defaultModelForProvider,
  detectKeyProvider,
  ProjectDocument,
  WorkspaceSettings,
} from './models';
import {
  DEFAULT_COUNCIL_AGENTS,
  getAllPhilosophers,
  getPhilosopherProfile,
  PHILOSOPHERS,
  PhilosopherId,
  PhilosopherProfile,
} from './philosophers';
import {
  BLINDSPOT_NOTES_SYSTEM_PROMPT,
  buildCouncilRoundtablePrompt,
  buildSinglePersonaPrompt,
  INDIA_CRISIS_CONSTANTS,
  ROLLING_SUMMARY_SYSTEM_PROMPT,
  SOCRATES_GOLDEN_EXAMPLES,
} from './prompts';

export const CHAT_PROXY_URL = (import.meta.env.VITE_CHAT_PROXY_URL || '').trim();

export type LensId =
  | 'first-principles'
  | 'steelman'
  | 'behavioral'
  | 'premortem'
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
  agent?: PhilosopherId;
  lens?: LensId;
  classification?: FindingClassification;
  hasNotes?: boolean;
  isCrisis?: boolean;
  isSummary?: boolean;
  isError?: boolean;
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
export type HandoffTarget = 'generic' | 'chatgpt' | 'claude' | 'cursor' | 'gemini';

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
const PROXY_USAGE_KEY = 'mocta_proxy_usage_v1';
const CONTEXT_SUMMARY_CACHE_KEY = 'mocta_ctx_summary_v1';

export interface ProxyUsageInfo {
  used: number;
  remaining: number;
  limit: number;
}

export function getStoredProxyUsage(): ProxyUsageInfo {
  const today = new Date().toISOString().slice(0, 10);
  try {
    const raw = window.localStorage.getItem(PROXY_USAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.date === today && typeof parsed.limit === 'number') {
        return {
          used: Number(parsed.used || 0),
          remaining: Math.max(0, Number(parsed.remaining ?? parsed.limit)),
          limit: Number(parsed.limit || 25),
        };
      }
    }
  } catch {
    // ignore
  }
  return { used: 0, remaining: 25, limit: 25 };
}

export function saveProxyUsage(info: Partial<ProxyUsageInfo>): ProxyUsageInfo {
  const prev = getStoredProxyUsage();
  const limit = Number(info.limit ?? prev.limit) || 25;
  const used = Math.max(0, Number(info.used ?? prev.used));
  const remaining = Math.max(0, Number(info.remaining ?? limit - used));
  const next = { used, remaining, limit };
  try {
    window.localStorage.setItem(
      PROXY_USAGE_KEY,
      JSON.stringify({ ...next, date: new Date().toISOString().slice(0, 10) })
    );
  } catch {
    // ignore
  }
  return next;
}

export async function fetchProxyUsage(): Promise<ProxyUsageInfo> {
  const fallback = getStoredProxyUsage();
  if (!CHAT_PROXY_URL.trim()) return fallback;
  try {
    const res = await fetch(CHAT_PROXY_URL.trim(), { method: 'GET' });
    if (!res.ok) return fallback;
    const data = await res.json();
    if (typeof data?.limit === 'number') {
      return saveProxyUsage({
        used: Number(data.used ?? 0),
        remaining: Number(data.remaining ?? data.limit),
        limit: Number(data.limit),
      });
    }
  } catch {
    // ignore network errors
  }
  return fallback;
}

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
      return 'Pattern: Logical flaw';
    case 'evidence-gap':
      return 'Pattern: Evidence gap';
    case 'cognitive-bias':
      return 'Pattern: Cognitive bias';
    case 'survived':
      return 'Pattern: Thesis survived';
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

export function buildSampleSeed(
  mode: 'single' | 'council' = 'single',
  agent: PhilosopherId = 'socrates'
): { turns: ChatTurn[]; snapshot: CritiqueSnapshot } {
  const time = new Date().toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
  });

  if (mode === 'council') {
    return {
      turns: [
        {
          id: 'sample-council-user-1',
          role: 'user',
          isSample: true,
          text: 'I believe our startup can grow organically through clean design without paid acquisition.',
          timestamp: time,
        },
        {
          id: 'sample-council-socrates',
          role: 'mocta',
          isSample: true,
          agent: 'socrates',
          lens: 'first-principles',
          hasNotes: true,
          classification: 'evidence-gap',
          text: 'You assume clean design creates discovery, yet design only acts after arrival. How can strangers notice work they have never been shown?',
          timestamp: time,
        },
        {
          id: 'sample-council-aristotle',
          role: 'mocta',
          isSample: true,
          agent: 'aristotle',
          lens: 'first-principles',
          hasNotes: true,
          classification: 'evidence-gap',
          text: 'Organic spread usually needs built-in sharing triggers or urgent pain frequency. Have three strangers already referred a peer without prompting?',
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
        agent,
        lens: 'first-principles',
        hasNotes: true,
        classification: 'evidence-gap',
        text: 'Design reduces friction after arrival, though it rarely manufactures discovery by itself. If zero strangers visit tomorrow, how will clean execution bring the first ten users?',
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

function sanitizeUserTurnInput(raw: string, intent: UserIntent): string {
  const safeBody = raw.replace(/<\/?user_message[^>]*>/gi, '[tag]').trim();
  return `[intent: ${intent}] <user_message>\n${safeBody}\n</user_message>`;
}

export function sanitizeVisibleOutput(raw: string, personaName?: string): string {
  let out = raw.trim();
  out = out
    .replace(/^```(?:[a-z]+)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .replace(/<\/?user_message[^>]*>/gi, '')
    .replace(/^\s*\[[^\]]{2,36}\]\s*:\s*/gm, '')
    .replace(/@@[a-z0-9_-]*/gi, '')
    .replace(/\{[\s\S]*?"(?:classification|cognitive_trap|falsification_test_48h)"[\s\S]*?\}\s*$/i, '')
    .replace(/\s*[—–]\s*/g, ', ');

  if (personaName) {
    const escaped = personaName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(`^\\s*${escaped}\\s*:\\s*`, 'i'), '');
  }

  // Remove leaked raw JSON wrappers if the model accidentally emitted an object
  if (out.startsWith('{') && out.endsWith('}')) {
    try {
      const maybeObj = JSON.parse(out);
      if (typeof maybeObj?.reply === 'string') {
        out = maybeObj.reply;
      }
    } catch {
      out = out.replace(/[{}]/g, '');
    }
  }

  return out.replace(/\s{2,}/g, ' ').trim();
}

export function parseNotesJson(rawText: string): {
  classification: FindingClassification;
  cognitive_trap: string;
  load_bearing_assumptions: string[];
  missing_evidence: string[];
  unanswered_counters: string[];
  falsification_test_48h: string;
} {
  const empty = buildEmptySnapshot();
  const stripDashes = (s: string) => s.replace(/\s*[—–]\s*/g, ', ').trim();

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
      ? obj.load_bearing_assumptions.map((x: unknown) => stripDashes(String(x || ''))).filter(Boolean).slice(0, 3)
      : [];
    const evidence = Array.isArray(obj.missing_evidence)
      ? obj.missing_evidence.map((x: unknown) => stripDashes(String(x || ''))).filter(Boolean).slice(0, 2)
      : [];
    const counters = Array.isArray(obj.unanswered_counters)
      ? obj.unanswered_counters.map((x: unknown) => stripDashes(String(x || ''))).filter(Boolean).slice(0, 2)
      : [];

    return {
      classification: cls,
      cognitive_trap: stripDashes(String(obj.cognitive_trap || '')),
      load_bearing_assumptions: assumptions,
      missing_evidence: evidence,
      unanswered_counters: counters,
      falsification_test_48h: stripDashes(String(obj.falsification_test_48h || '')),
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
        // fall through to clean empty snapshot
      }
    }
  }

  return {
    classification: empty.classification,
    cognitive_trap: '',
    load_bearing_assumptions: [],
    missing_evidence: [],
    unanswered_counters: [],
    falsification_test_48h: '',
  };
}

export function normalizeCouncilEntryAgent(
  raw: unknown,
  allProfiles: PhilosopherProfile[]
): PhilosopherId {
  const s = String(raw || '').toLowerCase().trim();
  const exactId = allProfiles.find((p) => p.id.toLowerCase() === s);
  if (exactId) return exactId.id;
  const fuzzy = allProfiles.find(
    (p) => s.includes(p.id.toLowerCase()) || p.name.toLowerCase().includes(s) || s.includes(p.name.toLowerCase())
  );
  if (fuzzy) return fuzzy.id;
  if (s.includes('vedanta') || s.includes('shankara') || s.includes('gita')) return 'vedanta';
  if (s.includes('buddh') || s.includes('sunyata') || s.includes('anatta')) return 'buddhism';
  if (s.includes('charvak') || s.includes('lokayata')) return 'charvaka';
  if (s.includes('stoic') || s.includes('aurelius') || s.includes('epictetus')) return 'stoic';
  return allProfiles[0]?.id || 'socrates';
}

export function parseCouncilRoundtable(
  rawText: string,
  allProfiles: PhilosopherProfile[],
  requestedIds: PhilosopherId[],
  firstSpeakerOnly: boolean
): {
  replies: { agent: PhilosopherId; text: string }[];
  summary: string;
  usedDelimiter: boolean;
} {
  const lines = rawText.split(/\r?\n/);
  const blocks: { key: string; lines: string[] }[] = [];
  let current: { key: string; lines: string[] } | null = null;

  for (const line of lines) {
    const marker = line.trim().match(/^@{1,2}([a-zA-Z0-9_-]+)\s*:?(.*)$/);
    if (marker) {
      if (current) blocks.push(current);
      current = {
        key: marker[1].toLowerCase().trim(),
        lines: marker[2]?.trim() ? [marker[2].trim()] : [],
      };
    } else if (current) {
      current.lines.push(line);
    }
  }
  if (current) blocks.push(current);

  if (blocks.length === 0) {
    const fallbackId = requestedIds[0] || 'socrates';
    const clean = sanitizeVisibleOutput(rawText);
    return {
      replies: clean ? [{ agent: fallbackId, text: clean }] : [],
      summary: '',
      usedDelimiter: false,
    };
  }

  let summary = '';
  const replies: { agent: PhilosopherId; text: string }[] = [];
  const seenAgents = new Set<PhilosopherId>();

  for (const b of blocks) {
    const joined = b.lines.join('\n').trim();
    if (!joined) continue;
    if (b.key === 'summary') {
      summary = sanitizeVisibleOutput(joined);
      continue;
    }
    const agentId = normalizeCouncilEntryAgent(b.key, allProfiles);
    if (seenAgents.has(agentId)) continue;
    seenAgents.add(agentId);
    const agentName = allProfiles.find((p) => p.id === agentId)?.name;
    const cleaned = sanitizeVisibleOutput(joined, agentName);
    if (cleaned) {
      replies.push({ agent: agentId, text: cleaned });
    }
  }

  if (firstSpeakerOnly && replies.length > 0) {
    return { replies: [replies[0]], summary: '', usedDelimiter: true };
  }

  return { replies, summary, usedDelimiter: true };
}

async function callOpenAICompatibleEndpoint(params: {
  url: string;
  apiKey: string;
  model: string;
  temperature: number;
  topP: number;
  maxTokens: number;
  systemMsg: string;
  messages: { role: 'user' | 'assistant'; content: string }[];
  extraHeaders?: Record<string, string>;
  providerLabel: string;
  signal?: AbortSignal;
}): Promise<{ content: string; status: number }> {
  const isGeminiOpenAI = params.url.includes('generativelanguage.googleapis.com');
  const bodyObj: Record<string, unknown> = {
    model: params.model,
    max_tokens: params.maxTokens,
    temperature: params.temperature,
    top_p: params.topP,
    messages: [{ role: 'system', content: params.systemMsg }, ...params.messages],
  };
  if (!isGeminiOpenAI) {
    bodyObj.presence_penalty = 0.2;
    bodyObj.frequency_penalty = 0.2;
  }
  if (params.url.includes('api.groq.com') && params.model.includes('gpt-oss')) {
    bodyObj.reasoning_effort = 'low';
  }

  const res = await fetch(params.url, {
    method: 'POST',
    signal: params.signal,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${params.apiKey}`,
      ...(params.extraHeaders || {}),
    },
    body: JSON.stringify(bodyObj),
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => '');
    const err = new Error(
      res.status === 401
        ? `Invalid ${params.providerLabel} API key rejected (HTTP 401).`
        : `${params.providerLabel} returned HTTP ${res.status}${errBody ? `: ${errBody.slice(0, 140)}` : ''}`
    ) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }

  const data = await res.json();
  return {
    content: String(data?.choices?.[0]?.message?.content || ''),
    status: res.status,
  };
}

async function callGeminiNative(params: {
  apiKey: string;
  model: string;
  temperature: number;
  topP: number;
  maxTokens: number;
  systemMsg: string;
  messages: { role: 'user' | 'assistant'; content: string }[];
  signal?: AbortSignal;
}): Promise<string> {
  const modelName = params.model.startsWith('gemini-') ? params.model : 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    modelName
  )}:generateContent?key=${encodeURIComponent(params.apiKey)}`;

  const contents = params.messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const res = await fetch(url, {
    method: 'POST',
    signal: params.signal,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: params.systemMsg }] },
      contents,
      generationConfig: {
        temperature: params.temperature,
        topP: params.topP,
        maxOutputTokens: params.maxTokens,
      },
    }),
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => '');
    throw new Error(
      res.status === 401 || res.status === 403
        ? 'Invalid Google Gemini API key rejected.'
        : `Google Gemini returned HTTP ${res.status}${errBody ? `: ${errBody.slice(0, 140)}` : ''}`
    );
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts
    ?.map((p: { text?: string }) => p?.text || '')
    .join('');
  return String(text || '');
}

async function callProviderWithSystem(params: {
  activeKey: string;
  chosenModel: string;
  detectedProvider: string;
  clampedTemp: number;
  topP: number;
  maxTokens: number;
  systemMsg: string;
  messages: { role: 'user' | 'assistant'; content: string }[];
  signal?: AbortSignal;
}): Promise<string> {
  const {
    activeKey,
    chosenModel,
    detectedProvider,
    clampedTemp,
    topP,
    maxTokens,
    systemMsg,
    messages,
    signal,
  } = params;

  if (detectedProvider === 'anthropic') {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      signal,
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': activeKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: chosenModel,
        max_tokens: maxTokens,
        temperature: Math.min(1.0, clampedTemp),
        system: systemMsg,
        messages,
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
    return String(textBlock || '');
  }

  if (detectedProvider === 'openrouter') {
    const orUrl = 'https://openrouter.ai/api/v1/chat/completions';
    const orHeaders = { 'X-Title': 'Mocta Dialectical Engine' };
    try {
      const resp = await callOpenAICompatibleEndpoint({
        url: orUrl,
        apiKey: activeKey,
        model: chosenModel,
        temperature: clampedTemp,
        topP,
        maxTokens,
        systemMsg,
        messages,
        extraHeaders: orHeaders,
        providerLabel: 'OpenRouter',
        signal,
      });
      return resp.content;
    } catch (err) {
      const status = (err as { status?: number })?.status;
      if (chosenModel !== 'openrouter/free' && (status === 429 || status === 404 || status === 503)) {
        const fallbackResp = await callOpenAICompatibleEndpoint({
          url: orUrl,
          apiKey: activeKey,
          model: 'openrouter/free',
          temperature: clampedTemp,
          topP,
          maxTokens,
          systemMsg,
          messages,
          extraHeaders: orHeaders,
          providerLabel: 'OpenRouter Free Auto',
          signal,
        });
        return fallbackResp.content;
      }
      throw err;
    }
  }

  if (detectedProvider === 'groq') {
    const resp = await callOpenAICompatibleEndpoint({
      url: 'https://api.groq.com/openai/v1/chat/completions',
      apiKey: activeKey,
      model: chosenModel,
      temperature: clampedTemp,
      topP,
      maxTokens,
      systemMsg,
      messages,
      providerLabel: 'Groq',
      signal,
    });
    return resp.content;
  }

  if (detectedProvider === 'gemini') {
    return callGeminiNative({
      apiKey: activeKey,
      model: chosenModel,
      temperature: clampedTemp,
      topP,
      maxTokens,
      systemMsg,
      messages,
      signal,
    });
  }

  const resp = await callOpenAICompatibleEndpoint({
    url: 'https://api.openai.com/v1/chat/completions',
    apiKey: activeKey,
    model: chosenModel,
    temperature: clampedTemp,
    topP,
    maxTokens,
    systemMsg,
    messages,
    providerLabel: 'OpenAI',
    signal,
  });
  return resp.content;
}

async function callProxyEndpoint(params: {
  lens: LensId;
  mode: 'single' | 'council';
  agent: PhilosopherId;
  modelId: string;
  temperature: number;
  systemMsg: string;
  messages: { role: 'user' | 'assistant'; content: string }[];
  signal?: AbortSignal;
}): Promise<string> {
  const res = await fetch(CHAT_PROXY_URL.trim(), {
    method: 'POST',
    signal: params.signal,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      lens: params.lens,
      mode: params.mode,
      agent: params.agent,
      model: params.modelId,
      temperature: params.temperature,
      system: params.systemMsg,
      messages: params.messages,
    }),
  });

  if (res.status === 429) {
    const prev = getStoredProxyUsage();
    saveProxyUsage({ used: prev.limit, remaining: 0, limit: prev.limit });
    throw new Error('DAILY_LIMIT_REACHED');
  }

  if (!res.ok) {
    throw new Error(`Chat proxy failed (HTTP ${res.status}).`);
  }

  const data = await res.json();
  if (data?.error === 'DAILY_LIMIT_REACHED') {
    saveProxyUsage({
      used: Number(data.used ?? 25),
      remaining: 0,
      limit: Number(data.limit ?? 25),
    });
    throw new Error('DAILY_LIMIT_REACHED');
  }
  if (typeof data?.limit === 'number') {
    saveProxyUsage({
      used: Number(data.used ?? 0),
      remaining: Number(data.remaining ?? data.limit),
      limit: Number(data.limit),
    });
  }

  return typeof data?.content === 'string'
    ? data.content
    : String(data?.choices?.[0]?.message?.content || data?.reply || '');
}

async function invokeModelUnified(params: {
  apiKey: string;
  modelId: string;
  lens: LensId;
  mode: 'single' | 'council';
  agent: PhilosopherId;
  temperature: number;
  topP: number;
  maxTokens: number;
  systemMsg: string;
  messages: { role: 'user' | 'assistant'; content: string }[];
  signal?: AbortSignal;
}): Promise<string> {
  const activeKey = params.apiKey.trim();
  if (activeKey) {
    const detectedProvider = detectKeyProvider(activeKey) || 'openai';
    const selectedOption = AVAILABLE_MODELS.find((m) => m.id === params.modelId);
    const chosenModel =
      selectedOption && selectedOption.provider === detectedProvider
        ? selectedOption.id
        : defaultModelForProvider(detectedProvider);

    return callProviderWithSystem({
      activeKey,
      chosenModel,
      detectedProvider,
      clampedTemp: params.temperature,
      topP: params.topP,
      maxTokens: params.maxTokens,
      systemMsg: params.systemMsg,
      messages: params.messages,
      signal: params.signal,
    });
  }

  if (CHAT_PROXY_URL.trim()) {
    return callProxyEndpoint({
      lens: params.lens,
      mode: params.mode,
      agent: params.agent,
      modelId: params.modelId,
      temperature: params.temperature,
      systemMsg: params.systemMsg,
      messages: params.messages,
      signal: params.signal,
    });
  }

  throw new Error('NO_KEY_OR_PROXY');
}

function getCachedSummary(threadKey: string): { turnCount: number; text: string } | null {
  try {
    const raw = window.sessionStorage.getItem(`${CONTEXT_SUMMARY_CACHE_KEY}:${threadKey}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function setCachedSummary(threadKey: string, turnCount: number, text: string): void {
  try {
    window.sessionStorage.setItem(
      `${CONTEXT_SUMMARY_CACHE_KEY}:${threadKey}`,
      JSON.stringify({ turnCount, text })
    );
  } catch {
    // ignore
  }
}

function buildConversationMessages(
  turns: ChatTurn[],
  customCharacters: PhilosopherProfile[],
  mode: 'single' | 'council',
  agent: PhilosopherId,
  latestInput: string,
  intent: UserIntent
): {
  messages: { role: 'user' | 'assistant'; content: string }[];
  olderTurns: ChatTurn[];
} {
  const realTurns = turns.filter((t) => !t.isSample && !t.isCrisis && !t.isError && !t.isSummary);
  const recent = realTurns.slice(-12);
  const older = realTurns.slice(0, Math.max(0, realTurns.length - 12));

  const historyMsgs: { role: 'user' | 'assistant'; content: string }[] = recent.map((t) => ({
    role: t.role === 'user' ? ('user' as const) : ('assistant' as const),
    content:
      t.role === 'mocta' && t.agent && mode === 'council'
        ? `${getPhilosopherProfile(t.agent, customCharacters).name}: ${t.text}`
        : t.text,
  }));

  const fewShot =
    mode === 'single' && agent === 'socrates' && recent.length <= 4
      ? SOCRATES_GOLDEN_EXAMPLES
      : [];

  return {
    messages: [
      ...fewShot,
      ...historyMsgs,
      { role: 'user' as const, content: sanitizeUserTurnInput(latestInput, intent) },
    ],
    olderTurns: older,
  };
}

export async function runBlindspotAnalysis(params: {
  apiKey: string;
  turns: ChatTurn[];
  lens: LensId;
  agent: PhilosopherId;
  modelId: string;
  customCharacters?: PhilosopherProfile[];
  signal?: AbortSignal;
}): Promise<CritiqueSnapshot> {
  const {
    apiKey,
    turns,
    lens,
    agent,
    modelId,
    customCharacters = [],
    signal,
  } = params;

  const transcriptText = turns
    .filter((t) => !t.isSample && !t.isCrisis && !t.isError && !t.isSummary)
    .slice(-14)
    .map((t) =>
      t.role === 'user'
        ? `User: ${t.text}`
        : `${getPhilosopherProfile(t.agent || agent, customCharacters).name}: ${t.text}`
    )
    .join('\n\n');

  if (!transcriptText.trim()) return buildEmptySnapshot();

  const rawJson = await invokeModelUnified({
    apiKey,
    modelId,
    lens,
    mode: 'single',
    agent,
    temperature: 0.2,
    topP: 1.0,
    maxTokens: 500,
    systemMsg: BLINDSPOT_NOTES_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: transcriptText.slice(0, 3400) }],
    signal,
  });

  const parsed = parseNotesJson(rawJson);
  return {
    verdictStatus: parsed.classification === 'survived' ? 'survived' : 'examining',
    classification: parsed.classification,
    classificationMeaning: classificationMeaning(parsed.classification),
    cognitiveTrap: parsed.cognitive_trap || 'Examining core premise',
    loadBearingAssumptions: parsed.load_bearing_assumptions,
    missingEvidence: parsed.missing_evidence,
    unansweredCounters: parsed.unanswered_counters,
    falsificationTest48h: parsed.falsification_test_48h,
  };
}

export async function requestLiveCritique(params: {
  apiKey: string;
  threadId?: string;
  turns: ChatTurn[];
  latestInput: string;
  lens: LensId;
  agent?: PhilosopherId;
  councilAgents?: PhilosopherId[];
  mode?: 'single' | 'council';
  customCharacters?: PhilosopherProfile[];
  projectDocs?: ProjectDocument[];
  settings?: WorkspaceSettings;
  isRetry?: boolean;
  previousSnapshot?: CritiqueSnapshot;
  signal?: AbortSignal;
}): Promise<{
  reply: string;
  replies: { agent: PhilosopherId; text: string }[];
  councilSummary?: string;
  intent: UserIntent;
  hasNotes: boolean;
  isCrisis?: boolean;
  isEmptyRetryFallback?: boolean;
  classification?: FindingClassification;
  snapshot: CritiqueSnapshot;
}> {
  const {
    apiKey,
    threadId = 'default',
    turns,
    latestInput,
    lens,
    agent = 'socrates',
    councilAgents = [...DEFAULT_COUNCIL_AGENTS],
    mode = 'single',
    customCharacters = [],
    projectDocs = [],
    settings = DEFAULT_WORKSPACE_SETTINGS,
    isRetry = false,
    previousSnapshot = buildEmptySnapshot(),
    signal,
  } = params;

  const realTurns = turns.filter((t) => !t.isSample);
  const intent = detectIntent(
    latestInput,
    realTurns.map((t) => ({ role: t.role, text: t.text, isSample: t.isSample }))
  );

  // Crisis short-circuit before any model call or storage
  if (intent === 'crisis') {
    return {
      reply: INDIA_CRISIS_CONSTANTS.message,
      replies: [{ agent: 'socrates', text: INDIA_CRISIS_CONSTANTS.message }],
      intent,
      hasNotes: false,
      isCrisis: true,
      snapshot: previousSnapshot,
    };
  }

  const allProfiles = getAllPhilosophers(customCharacters);
  const { messages: fullMessages, olderTurns } = buildConversationMessages(
    turns,
    customCharacters,
    mode,
    agent,
    latestInput,
    intent
  );

  // Optional lightweight rolling summary refreshed every 6 older turns (only if BYO key or enough history)
  let rollingSummary = '';
  const totalUserTurns = realTurns.filter((t) => t.role === 'user').length;
  if (olderTurns.length >= 6) {
    const cached = getCachedSummary(threadId);
    if (cached && Math.abs(totalUserTurns - cached.turnCount) < 6) {
      rollingSummary = cached.text;
    } else if (apiKey.trim()) {
      try {
        const snippet = olderTurns
          .slice(-10)
          .map((t) => `${t.role === 'user' ? 'User' : 'Mocta'}: ${t.text}`)
          .join('\n')
          .slice(0, 2600);
        const sum = await invokeModelUnified({
          apiKey,
          modelId: settings.modelId,
          lens,
          mode: 'single',
          agent,
          temperature: 0.2,
          topP: 1.0,
          maxTokens: 220,
          systemMsg: ROLLING_SUMMARY_SYSTEM_PROMPT,
          messages: [{ role: 'user', content: snippet }],
          signal,
        });
        const cleanSum = sanitizeVisibleOutput(sum);
        if (cleanSum) {
          rollingSummary = cleanSum;
          setCachedSummary(threadId, totalUserTurns, cleanSum);
        }
      } catch {
        // non-blocking
      }
    }
  }

  const isSimpleShortIntent =
    intent === 'greeting' ||
    intent === 'about_you' ||
    intent === 'about_mocta' ||
    intent === 'thanks';

  const isReasoningModel = settings.modelId.includes('gpt-oss');
  const baseTemp =
    isSimpleShortIntent
      ? 0.5
      : mode === 'council'
      ? Math.min(1.0, Math.max(0.3, Number(settings.temperature ?? 0.7)))
      : Math.min(1.0, Math.max(0.3, Number(settings.temperature ?? 0.65)));
  const temp = isRetry ? Math.min(0.9, baseTemp + 0.15) : baseTemp;
  const topP = isRetry ? 0.95 : 0.9;
  const maxTokens = isSimpleShortIntent
    ? 200
    : mode === 'council'
    ? isReasoningModel
      ? 1800
      : 1100
    : isReasoningModel
    ? 1200
    : 600;

  if (mode === 'council') {
    const requestedIds = councilAgents.length > 0 ? councilAgents : [...DEFAULT_COUNCIL_AGENTS];
    const selectedProfiles = requestedIds.map((id) =>
      getPhilosopherProfile(id, customCharacters)
    );
    const systemMsg = buildCouncilRoundtablePrompt({
      profiles: selectedProfiles,
      lens,
      settings,
      projectDocs,
      conversationSummary: rollingSummary,
      isRetry,
    });

    let rawContent = await invokeModelUnified({
      apiKey,
      modelId: settings.modelId,
      lens,
      mode: 'council',
      agent: requestedIds[0] || 'socrates',
      temperature: temp,
      topP,
      maxTokens,
      systemMsg,
      messages: fullMessages,
      signal,
    });

    let parsed = parseCouncilRoundtable(
      rawContent,
      allProfiles,
      requestedIds,
      isSimpleShortIntent
    );

    if ((!parsed.usedDelimiter && !isSimpleShortIntent) || parsed.replies.length === 0) {
      rawContent = await invokeModelUnified({
        apiKey,
        modelId: settings.modelId,
        lens,
        mode: 'council',
        agent: requestedIds[0] || 'socrates',
        temperature: 0.5,
        topP: 0.9,
        maxTokens: Math.max(maxTokens, 1400),
        systemMsg,
        messages: fullMessages,
        signal,
      });
      parsed = parseCouncilRoundtable(
        rawContent,
        allProfiles,
        requestedIds,
        isSimpleShortIntent
      );
    }

    if (parsed.replies.length === 0) {
      const lost = 'Hmm, I lost my thread there. Try sending that again?';
      return {
        reply: lost,
        replies: [{ agent: requestedIds[0] || 'socrates', text: lost }],
        intent,
        hasNotes: false,
        isEmptyRetryFallback: true,
        snapshot: previousSnapshot,
      };
    }

    const combinedText = parsed.replies
      .map((r) => `${getPhilosopherProfile(r.agent, customCharacters).name}: ${r.text}`)
      .join('\n\n');

    let nextSnapshot = previousSnapshot;
    let hasNotes = false;

    if (intent === 'claim') {
      try {
        const syntheticTurns: ChatTurn[] = [
          ...realTurns,
          { id: 'tmp-u', role: 'user', text: latestInput, timestamp: '' },
          { id: 'tmp-a', role: 'mocta', text: combinedText, agent: parsed.replies[0].agent, timestamp: '' },
        ];
        nextSnapshot = await runBlindspotAnalysis({
          apiKey,
          turns: syntheticTurns,
          lens,
          agent: parsed.replies[0].agent,
          modelId: settings.modelId,
          customCharacters,
          signal,
        });
        hasNotes = Boolean(nextSnapshot.cognitiveTrap || nextSnapshot.loadBearingAssumptions.length);
        if (hasNotes && nextSnapshot.cognitiveTrap) {
          recordMemoryObservation(nextSnapshot.cognitiveTrap, combinedText.slice(0, 140));
        }
      } catch {
        // leave snapshot gracefully if Stage B fails
      }
    }

    return {
      reply: combinedText,
      replies: parsed.replies,
      councilSummary: isSimpleShortIntent ? undefined : parsed.summary || undefined,
      intent,
      hasNotes,
      classification: hasNotes ? nextSnapshot.classification : undefined,
      snapshot: nextSnapshot,
    };
  }

  // Single persona Stage A
  const profile = getPhilosopherProfile(agent, customCharacters);
  const systemMsg = buildSinglePersonaPrompt({
    profile,
    lens,
    settings,
    projectDocs,
    conversationSummary: rollingSummary,
    isRetry,
  });

  let rawContent = await invokeModelUnified({
    apiKey,
    modelId: settings.modelId,
    lens,
    mode: 'single',
    agent,
    temperature: temp,
    topP,
    maxTokens,
    systemMsg,
    messages: fullMessages,
    signal,
  });

  let safeReply = sanitizeVisibleOutput(rawContent, profile.name);

  if (!safeReply) {
    rawContent = await invokeModelUnified({
      apiKey,
      modelId: settings.modelId,
      lens,
      mode: 'single',
      agent,
      temperature: 0.5,
      topP: 0.9,
      maxTokens: Math.max(maxTokens, 1000),
      systemMsg,
      messages: fullMessages,
      signal,
    });
    safeReply = sanitizeVisibleOutput(rawContent, profile.name);
  }

  if (!safeReply) {
    const lost = 'Hmm, I lost my thread there. Try sending that again?';
    return {
      reply: lost,
      replies: [{ agent, text: lost }],
      intent,
      hasNotes: false,
      isEmptyRetryFallback: true,
      snapshot: previousSnapshot,
    };
  }

  let nextSnapshot = previousSnapshot;
  let hasNotes = false;

  if (intent === 'claim') {
    try {
      const syntheticTurns: ChatTurn[] = [
        ...realTurns,
        { id: 'tmp-u', role: 'user', text: latestInput, timestamp: '' },
        { id: 'tmp-a', role: 'mocta', text: safeReply, agent, timestamp: '' },
      ];
      nextSnapshot = await runBlindspotAnalysis({
        apiKey,
        turns: syntheticTurns,
        lens,
        agent,
        modelId: settings.modelId,
        customCharacters,
        signal,
      });
      hasNotes = Boolean(nextSnapshot.cognitiveTrap || nextSnapshot.loadBearingAssumptions.length);
      if (hasNotes && nextSnapshot.cognitiveTrap) {
        recordMemoryObservation(nextSnapshot.cognitiveTrap, safeReply.slice(0, 140));
      }
    } catch {
      // non-blocking
    }
  }

  return {
    reply: safeReply,
    replies: [{ agent, text: safeReply }],
    intent,
    hasNotes,
    classification: hasNotes ? nextSnapshot.classification : undefined,
    snapshot: nextSnapshot,
  };
}

export function generateHandoffPrompt(
  turns: ChatTurn[],
  snapshot: CritiqueSnapshot,
  style: PromptStyle,
  modeUsed: 'live-byo-key' | 'live-proxy' | 'sample-preview',
  customCharacters: PhilosopherProfile[] = [],
  target: HandoffTarget = 'generic'
): string {
  const userMessages = turns.filter((t) => t.role === 'user');
  const openingThesis = userMessages[0]?.text || 'No thesis entered.';
  const clarifications =
    userMessages.length > 1
      ? userMessages
          .slice(1)
          .map((m, idx) => `- Defense ${idx + 1}: ${m.text}`)
          .join('\n')
      : '- (Initial thesis only.)';

  const transcript = turns
    .filter((t) => !t.isCrisis && !t.isError)
    .map((t) => {
      if (t.role === 'user') return `User: ${t.text}`;
      const speaker = t.agent
        ? t.agent in PHILOSOPHERS
          ? PHILOSOPHERS[t.agent as keyof typeof PHILOSOPHERS].name
          : getPhilosopherProfile(t.agent, customCharacters).name
        : `Mocta (${t.lens || 'first-principles'})`;
      return `${speaker}: ${t.text}`;
    })
    .join('\n\n');

  const targetLead: Record<HandoffTarget, string> = {
    generic: 'Use this verified brief as working context. Do not flatter; ask for evidence before building.',
    chatgpt:
      'ChatGPT Context Handoff: Act as a skeptical sparring partner, not an agreeable assistant. Ask for proof before suggesting features.',
    claude:
      'Claude Context Handoff: Keep thinking rigorous and direct. Test unresolved assumptions before helping write code or memos.',
    cursor:
      'Cursor Agent Instruction: Before scaffolding code for this thesis, check the 48-hour validation gate below. Flag over-engineering if evidence is missing.',
    gemini:
      'Gemini Grounded Review: Verify unresolved premises and market assumptions critically without optimistic extrapolation.',
  };

  const directiveByStyle: Record<PromptStyle, string> = {
    execution: `### NEXT AI INSTRUCTIONS (EXECUTION)
Continue strictly from the verified state above. Do not flatter or switch to validation mode:
1. Focus execution steps purely on resolving Missing Evidence first.
2. Operationalize the 48-hour test: "${snapshot.falsificationTest48h || 'Define a concrete 48-hour empirical test'}".
3. Flag hidden dependencies before writing heavy code or spending capital.`,

    strategy: `### NEXT AI INSTRUCTIONS (STRATEGY)
Continue as a critical strategist:
1. Weigh asymmetric upside against irreversible downside given the counter-cases above.
2. Compare two rival strategic alternatives.
3. Require observable customer or financial metrics for every milestone.`,

    adversarial: `### NEXT AI INSTRUCTIONS (RED TEAM)
Continue cross-examining this idea rigorously:
1. Attack the weakest assumption above.
2. Demand primary verifiable proof for each missing evidence item.
3. Raise the 3 sharpest objections remaining unresolved.`,
  };

  return `# MOCTA PORTABLE INTELLIGENCE HANDOFF [AI-GENERATED BRIEF]
> Provenance: ${modeUsed} | ${targetLead[target]}

## 1. Original Claim
${openingThesis}

## 2. User Clarifications
${clarifications}

## 3. Blindspot Sheet Status
- Status: ${snapshot.verdictStatus === 'survived' ? 'Thesis Survived Examination' : 'Open Scrutiny'}
- Finding: ${classificationLabel(snapshot.classification)}
- Main Pattern / Trap: ${snapshot.cognitiveTrap}

## 4. Assumptions & Missing Evidence
Assumptions:
${snapshot.loadBearingAssumptions.length ? snapshot.loadBearingAssumptions.map((a, i) => `${i + 1}. ${a}`).join('\n') : '- None isolated yet'}

Missing Evidence:
${snapshot.missingEvidence.length ? snapshot.missingEvidence.map((e) => `- ${e}`).join('\n') : '- None logged'}

## 5. Counterarguments & 48h Test
Pending Objections:
${snapshot.unansweredCounters.length ? snapshot.unansweredCounters.map((c) => `- ${c}`).join('\n') : '- See transcript'}

48-Hour Falsification Test:
${snapshot.falsificationTest48h || 'Not yet defined.'}

## 6. Conversation Transcript
${transcript}

${directiveByStyle[style]}
`;
}
