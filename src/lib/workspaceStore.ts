import {
  buildEmptySnapshot,
  buildSampleSeed,
  ChatTurn,
  CritiqueSnapshot,
  LensId,
} from './dialectics';
import {
  AVAILABLE_MODELS,
  DEFAULT_WORKSPACE_SETTINGS,
  detectKeyProvider,
  defaultModelForProvider,
  ModelOption,
  ModelProvider,
  ProjectDocument,
  ResponseDepth,
  UnfilteredLevel,
  WorkspaceSettings,
} from './models';
import {
  DEFAULT_COUNCIL_AGENTS,
  PhilosopherId,
  PhilosopherProfile,
} from './philosophers';

export {
  AVAILABLE_MODELS,
  DEFAULT_WORKSPACE_SETTINGS,
  detectKeyProvider,
  defaultModelForProvider,
};
export type {
  ModelOption,
  ModelProvider,
  ProjectDocument,
  ResponseDepth,
  UnfilteredLevel,
  WorkspaceSettings,
};

export interface ConversationThread {
  id: string;
  title: string;
  pinned: boolean;
  archived?: boolean;
  updatedAt: number;
  mode: 'single' | 'council';
  agent: PhilosopherId;
  councilAgents: PhilosopherId[];
  lens: LensId;
  turns: ChatTurn[];
  snapshot: CritiqueSnapshot;
  verifiedAssumptions?: Record<string, boolean>;
}

const THREADS_KEY = 'mocta_threads_v1';
const ACTIVE_THREAD_KEY = 'mocta_active_thread_v1';
const DOCS_KEY = 'mocta_project_docs_v1';
const SETTINGS_KEY = 'mocta_settings_v1';
const CUSTOM_CHARS_KEY = 'mocta_custom_chars_v1';

export function createThread(opts?: {
  title?: string;
  mode?: 'single' | 'council';
  agent?: PhilosopherId;
  councilAgents?: PhilosopherId[];
  lens?: LensId;
  useSampleSeed?: boolean;
}): ConversationThread {
  const mode = opts?.mode || 'council';
  const agent = opts?.agent || 'socrates';
  const seed = buildSampleSeed(mode, agent);
  return {
    id: `thread-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: opts?.title || 'New Dialectic',
    pinned: false,
    archived: false,
    updatedAt: Date.now(),
    mode,
    agent,
    councilAgents: opts?.councilAgents?.length
      ? opts.councilAgents
      : [...DEFAULT_COUNCIL_AGENTS],
    lens: opts?.lens || 'first-principles',
    turns: opts?.useSampleSeed ? seed.turns : [],
    snapshot: opts?.useSampleSeed ? seed.snapshot : buildEmptySnapshot(),
    verifiedAssumptions: {},
  };
}

export function deriveThreadTitle(text: string): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return 'New Dialectic';
  return cleaned.length > 42 ? `${cleaned.slice(0, 42).trim()}…` : cleaned;
}

export type TimeBucketLabel =
  | 'Today'
  | 'Yesterday'
  | 'Previous 7 Days'
  | 'Older';

export function getTimeBucket(ts: number, now = Date.now()): TimeBucketLabel {
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const todayMs = startOfToday.getTime();
  const yesterdayMs = todayMs - 86_400_000;
  const weekMs = todayMs - 7 * 86_400_000;

  if (ts >= todayMs) return 'Today';
  if (ts >= yesterdayMs) return 'Yesterday';
  if (ts >= weekMs) return 'Previous 7 Days';
  return 'Older';
}

export function loadThreads(): ConversationThread[] {
  try {
    const raw = window.localStorage.getItem(THREADS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const cleaned = parsed.filter(
          (t) =>
            t.id !== 'thread-initial-sample' &&
            !(Array.isArray(t.turns) && t.turns.length > 0 && t.turns.every((turn: { isSample?: boolean }) => turn.isSample))
        );
        if (cleaned.length > 0) {
          return cleaned.map((t) => ({
            ...t,
            archived: Boolean(t.archived),
            verifiedAssumptions: t.verifiedAssumptions || {},
            councilAgents:
              Array.isArray(t.councilAgents) && t.councilAgents.length > 0
                ? t.councilAgents
                : [...DEFAULT_COUNCIL_AGENTS],
          }));
        }
      }
    }
  } catch {
    // fallback below
  }

  return [
    {
      ...createThread({
        title: 'New session',
        mode: 'council',
        agent: 'socrates',
        useSampleSeed: false,
      }),
      id: 'thread-initial',
    },
  ];
}

export function saveThreads(threads: ConversationThread[]): void {
  try {
    window.localStorage.setItem(THREADS_KEY, JSON.stringify(threads.slice(0, 50)));
  } catch {
    // ignore storage quota
  }
}

export function loadActiveThreadId(threads: ConversationThread[]): string {
  try {
    const saved = window.localStorage.getItem(ACTIVE_THREAD_KEY);
    if (saved && threads.some((t) => t.id === saved)) {
      return saved;
    }
  } catch {
    // ignore
  }
  return threads[0]?.id || 'thread-initial';
}

export function saveActiveThreadId(id: string): void {
  try {
    window.localStorage.setItem(ACTIVE_THREAD_KEY, id);
  } catch {
    // ignore
  }
}

export function loadProjectDocs(): ProjectDocument[] {
  try {
    const raw = window.localStorage.getItem(DOCS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveProjectDocs(docs: ProjectDocument[]): void {
  try {
    window.localStorage.setItem(DOCS_KEY, JSON.stringify(docs.slice(0, 15)));
  } catch {
    // ignore
  }
}

export function loadWorkspaceSettings(): WorkspaceSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_WORKSPACE_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      modelId:
        typeof parsed?.modelId === 'string' && parsed.modelId
          ? parsed.modelId
          : DEFAULT_WORKSPACE_SETTINGS.modelId,
      temperature:
        typeof parsed?.temperature === 'number' &&
        parsed.temperature >= 0 &&
        parsed.temperature <= 1.2
          ? parsed.temperature
          : DEFAULT_WORKSPACE_SETTINGS.temperature,
      unfilteredLevel:
        parsed?.unfilteredLevel === 'direct' ? 'direct' : 'raw',
      responseDepth:
        parsed?.responseDepth === 'deep' ? 'deep' : 'concise',
      customDirective:
        typeof parsed?.customDirective === 'string'
          ? parsed.customDirective
          : '',
    };
  } catch {
    return DEFAULT_WORKSPACE_SETTINGS;
  }
}

export function saveWorkspaceSettings(settings: WorkspaceSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function loadCustomCharacters(): PhilosopherProfile[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_CHARS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomCharacters(chars: PhilosopherProfile[]): void {
  try {
    window.localStorage.setItem(CUSTOM_CHARS_KEY, JSON.stringify(chars.slice(0, 20)));
  } catch {
    // ignore
  }
}
