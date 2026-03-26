// Mock storage to prevent NitroModules crash in Expo Go.
// react-native-mmkv requires a custom dev client (EAS Build). 
// For now, this in-memory mock will let the app run perfectly in Expo Go.

class MockStorage {
  private fallback = new Map<string, string>();

  getString(key: string): string | undefined {
    return this.fallback.get(key);
  }
  getBoolean(key: string): boolean | undefined {
    const val = this.getString(key);
    if (val === undefined) return undefined;
    return val === 'true';
  }
  set(key: string, value: string | boolean | number): void {
    this.fallback.set(key, String(value));
  }
  delete(key: string): void {
    this.fallback.delete(key);
  }
}

export const storage = new MockStorage();

export const StorageKeys = {
  API_BASE_URL: 'API_BASE_URL',
  CHAT_MODEL_KEY: 'chatModelKey',
  CHAT_MODEL_PROVIDER_ID: 'chatModelProviderId',
  EMBEDDING_MODEL_KEY: 'embeddingModelKey',
  EMBEDDING_MODEL_PROVIDER_ID: 'embeddingModelProviderId',
  THEME: 'theme',
  THINKING_ENABLED: 'thinkingEnabled',
  SYSTEM_INSTRUCTIONS: 'systemInstructions',
} as const;

import { Platform } from 'react-native';

export const getApiBaseUrl = (): string => {
  return storage.getString(StorageKeys.API_BASE_URL) ?? (Platform.OS === 'android' ? 'http://192.168.1.103:3000' : 'http://192.168.1.103:3000');
};

export const setApiBaseUrl = (url: string): void => {
  storage.set(StorageKeys.API_BASE_URL, url);
};
