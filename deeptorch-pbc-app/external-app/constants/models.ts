export interface StaticModel {
  key: string;
  name: string;
  providerId: string;
  providerName: string;
  badge?: { text: string; color: string };
  subtitle?: string;
}

export const STATIC_MODELS: StaticModel[] = [
  {
    key: 'gpt-5.2',
    name: 'GPT 5.2',
    providerId: 'openai',
    providerName: 'OpenAI',
    badge: { text: 'new', color: '#22d3ee' },
  },
  {
    key: 'models/gemini-1.5-pro',
    name: 'Gemini 3',
    providerId: 'gemini',
    providerName: 'Google',
  },
  {
    key: 'claude-opus-4-5-20251101',
    name: 'Claude 4.5 Opus',
    providerId: 'anthropic',
    providerName: 'Anthropic',
    badge: { text: 'max', color: '#f59e0b' },
  },
  {
    key: 'claude-sonnet-4-5-20250929',
    name: 'Claude 4.5 Sonnet',
    providerId: 'anthropic',
    providerName: 'Anthropic',
  },
  {
    key: 'deepseek-chat',
    name: 'DeepSeek V3.2',
    providerId: 'deepseek',
    providerName: 'DeepSeek',
  },
  {
    key: 'kimi-k2.5',
    name: 'Kimi K2.5',
    providerId: 'moonshot',
    providerName: 'Moonshot AI',
    subtitle: 'Long-context model',
  },
];

export const SOURCES_LIST = [
  { name: 'Web', key: 'web', icon: 'globe' as const },
  { name: 'Academic', key: 'academic', icon: 'graduation-cap' as const },
  { name: 'Social', key: 'discussions', icon: 'network' as const },
];
