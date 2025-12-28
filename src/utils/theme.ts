import { Theme, Style } from '@/types';
import { themeColors } from '@/constants/colors';

export interface ThemeStyles {
  colors: typeof themeColors.default;
  borderRadius: number;
  borderWidth: number;
  shadow: {
    shadowColor: string;
    shadowOffset: { width: number; height: number };
    shadowOpacity: number;
    shadowRadius: number;
    elevation?: number;
  };
  fontFamily: string;
}

/**
 * 根据主题和风格生成样式配置
 */
export function getThemeStyles(theme: Theme, style: Style): ThemeStyles {
  const colors = themeColors[theme];
  
  let borderRadius = 18;
  let borderWidth = 0;
  let shadow: ThemeStyles['shadow'] = {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  };
  let fontFamily = 'System';
  
  // 根据风格调整样式
  switch (style) {
    case 'modern':
      borderRadius = 20;
      break;
    case 'pixel':
      borderRadius = 0;
      borderWidth = 2;
      shadow = {
        shadowColor: colors.primary,
        shadowOffset: { width: 4, height: 4 },
        shadowOpacity: 1,
        shadowRadius: 0,
        elevation: 0,
      };
      fontFamily = 'monospace';
      break;
    case 'sketch':
      borderRadius = 20; // 手绘风格使用不规则圆角，这里简化处理
      borderWidth = 2;
      shadow = {
        shadowColor: '#000',
        shadowOffset: { width: 3, height: 3 },
        shadowOpacity: 0.15,
        shadowRadius: 0,
        elevation: 0,
      };
      fontFamily = 'System';
      break;
  }
  
  return {
    colors,
    borderRadius,
    borderWidth,
    shadow,
    fontFamily,
  };
}

/**
 * 创建样式对象（用于StyleSheet）
 */
export function createStyles(themeStyles: ThemeStyles) {
  const { Platform } = require('react-native');
  
  // 在 Web 平台上，将 shadow* 属性转换为 boxShadow
  const shadowStyle = Platform.OS === 'web' 
    ? { boxShadow: `${themeStyles.shadow.shadowOffset.width}px ${themeStyles.shadow.shadowOffset.height}px ${themeStyles.shadow.shadowRadius}px rgba(0, 0, 0, ${themeStyles.shadow.shadowOpacity})` }
    : themeStyles.shadow;
  
  return {
    container: {
      backgroundColor: themeStyles.colors.bgColor,
    },
    card: {
      backgroundColor: themeStyles.colors.cardBg,
      borderRadius: themeStyles.borderRadius,
      borderWidth: themeStyles.borderWidth,
      borderColor: themeStyles.colors.border,
      ...shadowStyle,
    },
    textMain: {
      color: themeStyles.colors.textMain,
      fontFamily: themeStyles.fontFamily,
    },
    textSec: {
      color: themeStyles.colors.textSec,
      fontFamily: themeStyles.fontFamily,
    },
    primary: {
      color: themeStyles.colors.primary,
    },
    button: {
      borderRadius: themeStyles.borderRadius,
      borderWidth: themeStyles.borderWidth,
      borderColor: themeStyles.colors.primary,
    },
  };
}

