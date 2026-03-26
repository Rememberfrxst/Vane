import { Colors, ThemeColors } from '../constants/colors';
import { useThemeStore } from '../store/theme.store';

export const useTheme = () => {
  const { theme, setTheme, toggleTheme } = useThemeStore();
  const colors: ThemeColors = Colors[theme];
  const isDark = theme === 'dark';

  return { theme, colors, isDark, setTheme, toggleTheme };
};
