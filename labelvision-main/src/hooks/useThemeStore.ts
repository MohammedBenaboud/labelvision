import { useState } from 'react';
import { theme } from '../utils/theme';

export const useThemeStore = () => {
  const [isDark, setIsDark] = useState(false);
  const [fontSize, setFontSize] = useState(theme.font.size.md);

  const toggleTheme = () => setIsDark(prev => !prev);
  const changeFontSize = (size: number) => setFontSize(size);

  return { isDark, fontSize, toggleTheme, changeFontSize };
};
