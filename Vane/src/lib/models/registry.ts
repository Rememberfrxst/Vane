import { ConfigModelProvider } from '../config/types';
import BaseModelProvider, { createProviderInstance } from './base/provider';
import { getConfiguredModelProviders } from '../config/serverRegistry';
import { providers } from './providers';
import { MinimalProvider, ModelList } from './types';
import configManager from '../config';

class ModelRegistry {
  activeProviders: (ConfigModelProvider & {
    provider: BaseModelProvider<any>;
  })[] = [];

  constructor() {
    this.initializeActiveProviders();
  }

  private initializeActiveProviders() {
    const configuredProviders = getConfiguredModelProviders();

    configuredProviders.forEach((p) => {
      try {
        const provider = providers[p.type];
        if (!provider) throw new Error('Invalid provider type');

        this.activeProviders.push({
          ...p,
          provider: createProviderInstance(provider, p.id, p.name, p.config),
        });
      } catch (err) {
        console.error(
          `Failed to initialize provider. Type: ${p.type}, ID: ${p.id}, Config: ${JSON.stringify(p.config)}, Error: ${err}`,
        );
      }
    });
  }

  async getActiveProviders() {
    const providers: MinimalProvider[] = [];

    await Promise.all(
      this.activeProviders.map(async (p) => {
        let m: ModelList = { chat: [], embedding: [] };

        try {
          m = await p.provider.getModelList();
        } catch (err: any) {
          console.error(
            `Failed to get model list. Type: ${p.type}, ID: ${p.id}, Error: ${err.message}`,
          );

          m = {
            chat: [
              {
                key: 'error',
                name: err.message,
              },
            ],
            embedding: [],
          };
        }

        providers.push({
          id: p.id,
          name: p.name,
          chatModels: m.chat,
          embeddingModels: m.embedding,
        });
      }),
    );

    return providers;
  }

  async loadChatModel(providerId: string, modelName: string) {
    // Try finding by ID first
    let provider = this.activeProviders.find((p) => p.id === providerId);

    // If not found, try finding by type (useful for hardcoded defaults)
    if (!provider) {
      provider = this.activeProviders.find((p) => p.type === providerId);
    }

    if (!provider) {
      throw new Error(
        `Invalid provider: ${providerId}. Please ensure the ${providerId.toUpperCase()} API key is set in your environment variables.`,
      );
    }

    const model = await provider.provider.loadChatModel(modelName);

    return model;
  }

  async loadEmbeddingModel(providerId: string, modelName: string) {
    // Strategy 1: Find provider by ID
    let provider = this.activeProviders.find((p) => p.id === providerId);

    // Strategy 2: Find provider by type
    if (!provider) {
      provider = this.activeProviders.find((p) => p.type === providerId);
    }

    // Strategy 3: Find any provider that has embedding support (OpenAI, Gemini, etc.)
    if (!provider) {
      provider = this.activeProviders.find(
        (p) => p.type === 'openai' || p.type === 'gemini',
      );
    }

    if (!provider) {
      throw new Error('No embedding provider available. Configure OpenAI or Gemini with a valid API key.');
    }

    // Try loading the requested model key first
    try {
      if (modelName && modelName !== '') {
        const model = await provider.provider.loadEmbeddingModel(modelName);
        return model;
      }
    } catch {
      // Requested model key invalid, try fallbacks
      console.warn(`Embedding model '${modelName}' not found, trying fallback...`);
    }

    // Fallback: try common default embedding models
    const fallbackKeys = ['text-embedding-3-small', 'text-embedding-3-large'];
    for (const fallbackKey of fallbackKeys) {
      try {
        const model = await provider.provider.loadEmbeddingModel(fallbackKey);
        return model;
      } catch {
        // Continue to next fallback
      }
    }

    // Last resort: try loading from any other provider that supports embeddings
    for (const p of this.activeProviders) {
      if (p.id === provider.id) continue; // Already tried this one
      try {
        const modelList = await p.provider.getModelList();
        if (modelList.embedding.length > 0) {
          const model = await p.provider.loadEmbeddingModel(modelList.embedding[0].key);
          return model;
        }
      } catch {
        continue;
      }
    }

    throw new Error('No valid embedding model found across any provider.');
  }

  async addProvider(
    type: string,
    name: string,
    config: Record<string, any>,
  ): Promise<ConfigModelProvider> {
    const provider = providers[type];
    if (!provider) throw new Error('Invalid provider type');

    const newProvider = configManager.addModelProvider(type, name, config);

    const instance = createProviderInstance(
      provider,
      newProvider.id,
      newProvider.name,
      newProvider.config,
    );

    let m: ModelList = { chat: [], embedding: [] };

    try {
      m = await instance.getModelList();
    } catch (err: any) {
      console.error(
        `Failed to get model list for newly added provider. Type: ${type}, ID: ${newProvider.id}, Error: ${err.message}`,
      );

      m = {
        chat: [
          {
            key: 'error',
            name: err.message,
          },
        ],
        embedding: [],
      };
    }

    this.activeProviders.push({
      ...newProvider,
      provider: instance,
    });

    return {
      ...newProvider,
      chatModels: m.chat || [],
      embeddingModels: m.embedding || [],
    };
  }

  async removeProvider(providerId: string): Promise<void> {
    configManager.removeModelProvider(providerId);
    this.activeProviders = this.activeProviders.filter(
      (p) => p.id !== providerId,
    );

    return;
  }

  async updateProvider(
    providerId: string,
    name: string,
    config: any,
  ): Promise<ConfigModelProvider> {
    const updated = await configManager.updateModelProvider(
      providerId,
      name,
      config,
    );
    const instance = createProviderInstance(
      providers[updated.type],
      providerId,
      name,
      config,
    );

    let m: ModelList = { chat: [], embedding: [] };

    try {
      m = await instance.getModelList();
    } catch (err: any) {
      console.error(
        `Failed to get model list for updated provider. Type: ${updated.type}, ID: ${updated.id}, Error: ${err.message}`,
      );

      m = {
        chat: [
          {
            key: 'error',
            name: err.message,
          },
        ],
        embedding: [],
      };
    }

    this.activeProviders.push({
      ...updated,
      provider: instance,
    });

    return {
      ...updated,
      chatModels: m.chat || [],
      embeddingModels: m.embedding || [],
    };
  }

  /* Using async here because maybe in the future we might want to add some validation?? */
  async addProviderModel(
    providerId: string,
    type: 'embedding' | 'chat',
    model: any,
  ): Promise<any> {
    const addedModel = configManager.addProviderModel(providerId, type, model);
    return addedModel;
  }

  async removeProviderModel(
    providerId: string,
    type: 'embedding' | 'chat',
    modelKey: string,
  ): Promise<void> {
    configManager.removeProviderModel(providerId, type, modelKey);
    return;
  }
}

export default ModelRegistry;
