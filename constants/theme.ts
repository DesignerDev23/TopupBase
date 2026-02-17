/**
 * TopupBase — Powering VTU agents
 * Primary: Orange #FF7A00 | Secondary: Black #111111 | Accent: Gold #FFC857
 */
export const theme = {
  colors: {
    primary: '#FF7A00',
    primaryDark: '#E56D00',
    secondary: '#111111',
    accent: '#FFC857',
    background: '#F8F9FB',
    surface: '#FFFFFF',
    text: '#111111',
    textSecondary: '#6B7280',
    success: '#10B981',
    error: '#EF4444',
    warning: '#F59E0B',
    border: '#E5E7EB',
    lowBalance: '#DC2626',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999,
  },
  /** Use these everywhere — loaded in root _layout */
  typography: {
    fontFamily: 'Outfit_400Regular',
    fontFamilyMedium: 'Outfit_500Medium',
    fontFamilySemiBold: 'Outfit_600SemiBold',
    fontFamilyBold: 'Outfit_700Bold',
  },
} as const;

export type Theme = typeof theme;
