// Web-only storage — Metro resolver picks this file on web platform
// This completely avoids importing react-native-mmkv (which needs native modules)

class WebStorage {
  getString(key: string): string | undefined {
    try {
      return window.localStorage.getItem(key) ?? undefined;
    } catch {
      return undefined;
    }
  }
  getBoolean(key: string): boolean | undefined {
    const val = this.getString(key);
    if (val === undefined) return undefined;
    return val === 'true';
  }
  set(key: string, value: string | boolean | number): void {
    try {
      window.localStorage.setItem(key, String(value));
    } catch {}
  }
  delete(key: string): void {
    try {
      window.localStorage.removeItem(key);
    } catch {}
  }
}

export const storage = new WebStorage();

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

export const getApiBaseUrl = (): string => {
  return storage.getString(StorageKeys.API_BASE_URL) ?? 'http://localhost:3000';
};

export const setApiBaseUrl = (url: string): void => {
  storage.set(StorageKeys.API_BASE_URL, url);
};
