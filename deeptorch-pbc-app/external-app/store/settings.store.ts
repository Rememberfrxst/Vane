import { create } from 'zustand';
import { storage, StorageKeys } from '../lib/storage';
import { ChatModelProvider } from '../lib/types';

interface SettingsState {
  apiBaseUrl: string;
  chatModelProvider: ChatModelProvider;
  embeddingModelProvider: ChatModelProvider;
  thinking: boolean;
  optimizationMode: string;
  sources: string[];
  systemInstructions: string;

  setApiBaseUrl: (url: string) => void;
  setChatModelProvider: (provider: ChatModelProvider) => void;
  setEmbeddingModelProvider: (provider: ChatModelProvider) => void;
  setThinking: (val: boolean) => void;
  setOptimizationMode: (mode: string) => void;
  setSources: (sources: string[]) => void;
  setSystemInstructions: (instructions: string) => void;
}

import { Platform } from 'react-native';

export const useSettingsStore = create<SettingsState>((set) => ({
  apiBaseUrl: storage.getString(StorageKeys.API_BASE_URL) ?? (Platform.OS === 'android' ? 'http://192.168.1.103:3000' : 'http://192.168.1.103:3000'),
  chatModelProvider: {
    key: storage.getString(StorageKeys.CHAT_MODEL_KEY) ?? 'kimi-k2.5',
    providerId: storage.getString(StorageKeys.CHAT_MODEL_PROVIDER_ID) ?? 'moonshot',
  },
  embeddingModelProvider: {
    key: storage.getString(StorageKeys.EMBEDDING_MODEL_KEY) ?? '',
    providerId: storage.getString(StorageKeys.EMBEDDING_MODEL_PROVIDER_ID) ?? '',
  },
  thinking: storage.getBoolean?.(StorageKeys.THINKING_ENABLED) ?? true,
  optimizationMode: 'speed',
  sources: ['web'],
  systemInstructions: storage.getString(StorageKeys.SYSTEM_INSTRUCTIONS) ?? '',

  setApiBaseUrl: (url) => {
    storage.set(StorageKeys.API_BASE_URL, url);
    set({ apiBaseUrl: url });
  },
  setChatModelProvider: (provider) => {
    storage.set(StorageKeys.CHAT_MODEL_KEY, provider.key);
    storage.set(StorageKeys.CHAT_MODEL_PROVIDER_ID, provider.providerId);
    set({ chatModelProvider: provider });
  },
  setEmbeddingModelProvider: (provider) => {
    storage.set(StorageKeys.EMBEDDING_MODEL_KEY, provider.key);
    storage.set(StorageKeys.EMBEDDING_MODEL_PROVIDER_ID, provider.providerId);
    set({ embeddingModelProvider: provider });
  },
  setThinking: (val) => {
    storage.set(StorageKeys.THINKING_ENABLED, String(val));
    set({ thinking: val });
  },
  setOptimizationMode: (mode) => set({ optimizationMode: mode }),
  setSources: (sources) => set({ sources }),
  setSystemInstructions: (instructions) => {
    storage.set(StorageKeys.SYSTEM_INSTRUCTIONS, instructions);
    set({ systemInstructions: instructions });
  },
}));
