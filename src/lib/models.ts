export type ModelProvider =
  | 'openrouter'
  | 'groq'
  | 'gemini'
  | 'openai'
  | 'anthropic';

export interface ModelOption {
  id: string;
  label: string;
  provider: ModelProvider;
  tierNote: string;
  isFreeTier?: boolean;
}

export const AVAILABLE_MODELS: ModelOption[] = [
  {
    id: 'openai/gpt-oss-120b',
    label: 'GPT-OSS 120B',
    provider: 'groq',
    tierNote: 'Free · Reasoning',
    isFreeTier: true,
  },
  {
    id: 'qwen/qwen3.8-27b',
    label: 'Qwen 3.8 27B',
    provider: 'groq',
    tierNote: 'Free · Fast',
    isFreeTier: true,
  },
  {
    id: 'nousresearch/hermes-3-llama-3.1-405b:free',
    label: 'Hermes 3 405B',
    provider: 'openrouter',
    tierNote: 'Free · Dialectic',
    isFreeTier: true,
  },
  {
    id: 'gemini-2.5-flash',
    label: 'Gemini 2.5 Flash',
    provider: 'gemini',
    tierNote: 'Free · BYO Key',
    isFreeTier: true,
  },
];

export type UnfilteredLevel = 'gentle' | 'direct' | 'blunt';
export type ResponseDepth = 'concise' | 'balanced' | 'deep';

// Note: mid-size free models can follow nuanced tone rules unevenly.
// Test stronger affordable proxy models (Claude Haiku/Sonnet class, Gemini Flash) against `npm run eval:chat`.
export interface WorkspaceSettings {
  modelId: string;
  temperature: number;
  unfilteredLevel: UnfilteredLevel;
  responseDepth: ResponseDepth;
  customDirective: string;
}

export const DEFAULT_WORKSPACE_SETTINGS: WorkspaceSettings = {
  modelId: 'openai/gpt-oss-120b',
  temperature: 0.65,
  unfilteredLevel: 'direct',
  responseDepth: 'balanced',
  customDirective: '',
};

export interface ProjectDocument {
  id: string;
  name: string;
  content: string;
  addedAt: number;
}

export function detectKeyProvider(apiKey: string): ModelProvider | null {
  const k = apiKey.trim();
  if (!k) return null;
  if (k.startsWith('sk-or-')) return 'openrouter';
  if (k.startsWith('gsk_')) return 'groq';
  if (k.startsWith('AIza')) return 'gemini';
  if (k.startsWith('sk-ant-')) return 'anthropic';
  if (k.startsWith('sk-')) return 'openai';
  return null;
}

export function defaultModelForProvider(provider: ModelProvider): string {
  const match = AVAILABLE_MODELS.find((m) => m.provider === provider);
  return match ? match.id : 'openrouter/free';
}
