import { create } from 'zustand';
import { storage, StorageKeys } from '../lib/storage';
import { Appearance } from 'react-native';

type ThemeMode = 'dark' | 'light';

interface ThemeState {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
}

const getInitialTheme = (): ThemeMode => {
  const saved = storage.getString(StorageKeys.THEME);
  if (saved === 'light' || saved === 'dark') return saved;
  return Appearance.getColorScheme() === 'light' ? 'light' : 'dark';
};

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: getInitialTheme(),
  setTheme: (theme) => {
    storage.set(StorageKeys.THEME, theme);
    set({ theme });
  },
  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark';
    storage.set(StorageKeys.THEME, next);
    set({ theme: next });
  },
}));
