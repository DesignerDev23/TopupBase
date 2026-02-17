import { theme } from './theme';

const tintColorLight = theme.colors.primary;
const tintColorDark = theme.colors.accent;

export default {
  light: {
    text: theme.colors.text,
    background: theme.colors.background,
    tint: tintColorLight,
    tabIconDefault: theme.colors.textSecondary,
    tabIconSelected: tintColorLight,
    primary: theme.colors.primary,
    secondary: theme.colors.secondary,
    accent: theme.colors.accent,
  },
  dark: {
    text: '#fff',
    background: theme.colors.secondary,
    tint: tintColorDark,
    tabIconDefault: '#9CA3AF',
    tabIconSelected: tintColorDark,
    primary: theme.colors.primary,
    secondary: theme.colors.secondary,
    accent: theme.colors.accent,
  },
};
