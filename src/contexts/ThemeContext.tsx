import React, { createContext, useContext, ReactNode } from 'react';
import { Theme, Style } from '@/types';
import { themeColors } from '@/constants/colors';
import { getThemeStyles } from '@/utils/theme';
import { useSettings } from './SettingsContext';

interface ThemeContextValue {
  theme: Theme;
  style: Style;
  colors: typeof themeColors.default;
  styles: ReturnType<typeof getThemeStyles>;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  // 从 SettingsContext 读取 theme 和 style，确保同步
  const { settings } = useSettings();
  const theme = settings.theme;
  const style = settings.style;

  const colors = themeColors[theme];
  const themeStyles = getThemeStyles(theme, style);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        style,
        colors,
        styles: {
          ...themeStyles,
          borderRadius: themeStyles.borderRadius,
        },
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

