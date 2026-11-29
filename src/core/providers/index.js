// Core providers — все провайдеры в одном месте
export { ThemeProvider, useTheme } from './ThemeProvider';
export { WindowManagerProvider, useWindowManager } from './WindowManagerProvider';
export {
  DesktopViewportProvider,
  useDesktopViewport,
} from './DesktopViewportProvider';
export {
  SystemPreferencesProvider,
  useSystemPreferences,
  ACCENT_COLORS,
  AVATAR_PRESETS,
} from './SystemPreferencesProvider';
