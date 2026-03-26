import { UIConfigField } from '@/lib/config/types';
import { getConfiguredModelProviderById } from '@/lib/config/serverRegistry';
import { Model, ModelList, ProviderMetadata } from '../../types';
import BaseEmbedding from '../../base/embedding';
import BaseModelProvider from '../../base/provider';
import BaseLLM from '../../base/llm';
import MoonshotLLM from './moonshotLLM';

interface MoonshotConfig {
  apiKey: string;
}

const defaultChatModels: Model[] = [
  {
    name: 'Kimi K2.5',
    key: 'kimi-k2.5',
  },
  {
    name: 'Kimi K2',
    key: 'kimi-k2',
  },
  {
    name: 'Moonshot v1 128k',
    key: 'moonshot-v1-128k',
  },
  {
    name: 'Moonshot v1 32k',
    key: 'moonshot-v1-32k',
  },
  {
    name: 'Moonshot v1 8k',
    key: 'moonshot-v1-8k',
  },
];

const providerConfigFields: UIConfigField[] = [
  {
    type: 'password',
    name: 'API Key',
    key: 'apiKey',
    description: 'Your Moonshot API key',
    required: true,
    placeholder: 'Moonshot API Key',
    env: 'MOONSHOT_API_KEY',
    scope: 'server',
  },
];

class MoonshotProvider extends BaseModelProvider<MoonshotConfig> {
  constructor(id: string, name: string, config: MoonshotConfig) {
    super(id, name, config);
  }

  async getDefaultModels(): Promise<ModelList> {
    return {
      embedding: [],
      chat: defaultChatModels,
    };
  }

  async getModelList(): Promise<ModelList> {
    const defaultModels = await this.getDefaultModels();
    const configProvider = getConfiguredModelProviderById(this.id)!;

    return {
      embedding: [],
      chat: [...defaultModels.chat, ...configProvider.chatModels],
    };
  }

  async loadChatModel(key: string): Promise<BaseLLM<any>> {
    const modelList = await this.getModelList();
    const exists = modelList.chat.find((m) => m.key === key);

    if (!exists) {
      throw new Error(
        'Error Loading Moonshot Chat Model. Invalid Model Selected',
      );
    }

    return new MoonshotLLM({
      apiKey: this.config.apiKey,
      model: key,
      baseURL: 'https://api.moonshot.ai/v1',
    });
  }

  async loadEmbeddingModel(key: string): Promise<BaseEmbedding<any>> {
    throw new Error('Moonshot Provider does not support embedding models.');
  }

  static parseAndValidate(raw: any): MoonshotConfig {
    if (!raw || typeof raw !== 'object')
      throw new Error('Invalid config provided. Expected object');
    if (!raw.apiKey)
      throw new Error('Invalid config provided. API key must be provided');

    return {
      apiKey: String(raw.apiKey),
    };
  }

  static getProviderConfigFields(): UIConfigField[] {
    return providerConfigFields;
  }

  static getProviderMetadata(): ProviderMetadata {
    return {
      key: 'moonshot',
      name: 'Moonshot AI',
    };
  }
}

export default MoonshotProvider;
