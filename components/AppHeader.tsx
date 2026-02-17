import { Typography } from '@/components/ui/Typography';
import { theme } from '@/constants/theme';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface AppHeaderProps {
  title?: string;
  subtitle?: string;
}

export function AppHeader({ title, subtitle }: AppHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrapper, { paddingTop: insets.top }]}>
      <Typography variant="overline" color={theme.colors.primary}>
        TOPUPBASE
      </Typography>
      {title != null && (
        <Typography variant="h1" color={theme.colors.text} style={styles.title}>
          {title}
        </Typography>
      )}
      {subtitle != null && (
        <Typography variant="bodySmall" color={theme.colors.textSecondary}>
          {subtitle}
        </Typography>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.sm,
    backgroundColor: theme.colors.background,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  title: {
    marginTop: 2,
  },
});
