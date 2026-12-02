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
    id: 'openrouter/free',
    label: 'OpenRouter Auto',
    provider: 'openrouter',
    tierNote: 'Free · Auto-Fallback Router',
    isFreeTier: true,
  },
  {
    id: 'nousresearch/hermes-3-llama-3.1-405b:free',
    label: 'Hermes 3 405B',
    provider: 'openrouter',
    tierNote: 'Free · Unfiltered Roleplay',
    isFreeTier: true,
  },
  {
    id: 'openai/gpt-oss-120b',
    label: 'GPT-OSS 120B (Groq)',
    provider: 'groq',
    tierNote: 'Free · Fast Reasoning',
    isFreeTier: true,
  },
  {
    id: 'qwen/qwen3.8-27b',
    label: 'Qwen 3.8 27B (Groq)',
    provider: 'groq',
    tierNote: 'Free · Ultra-Fast',
    isFreeTier: true,
  },
  {
    id: 'gemini-2.5-flash',
    label: 'Gemini 2.5 Flash',
    provider: 'gemini',
    tierNote: 'Free · High Daily Quota',
    isFreeTier: true,
  },
  {
    id: 'gpt-4o-mini',
    label: 'GPT-4o Mini',
    provider: 'openai',
    tierNote: 'Paid · OpenAI',
  },
  {
    id: 'gpt-4o',
    label: 'GPT-4o',
    provider: 'openai',
    tierNote: 'Paid · Deep Reasoning',
  },
  {
    id: 'claude-3-5-haiku-latest',
    label: 'Claude 3.5 Haiku',
    provider: 'anthropic',
    tierNote: 'Paid · Anthropic',
  },
  {
    id: 'claude-sonnet-4-20250514',
    label: 'Claude Sonnet 4',
    provider: 'anthropic',
    tierNote: 'Paid · Flagship',
  },
];

export type UnfilteredLevel = 'direct' | 'raw';
export type ResponseDepth = 'concise' | 'deep';

export interface WorkspaceSettings {
  modelId: string;
  temperature: number;
  unfilteredLevel: UnfilteredLevel;
  responseDepth: ResponseDepth;
  customDirective: string;
}

export const DEFAULT_WORKSPACE_SETTINGS: WorkspaceSettings = {
  modelId: 'nousresearch/hermes-3-llama-3.1-405b:free',
  temperature: 0.78,
  unfilteredLevel: 'raw',
  responseDepth: 'concise',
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
