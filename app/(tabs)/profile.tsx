import { AppHeader } from '@/components/AppHeader';
import { Typography } from '@/components/ui/Typography';
import { theme } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'expo-router';
import React from 'react';
import { Alert, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const ROWS = [
  { id: 'analytics', label: 'Business analytics', route: '/analytics' },
  { id: 'subagents', label: 'Sub-agents', route: '/sub-agents' },
  { id: 'fund', label: 'Fund wallet', route: '/fund-wallet' },
];

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <View style={styles.container}>
      <AppHeader title="Profile" subtitle="Account & settings" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + theme.spacing.xl }]}
        showsVerticalScrollIndicator={false}
      >
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Typography variant="h1" color="#fff">
            {(user?.name ?? user?.email ?? 'A').charAt(0).toUpperCase()}
          </Typography>
        </View>
        <Typography variant="h2" color={theme.colors.text} style={styles.name}>
          {user?.name || 'Agent'}
        </Typography>
        <Typography variant="bodySmall" color={theme.colors.textSecondary}>
          {user?.email}
        </Typography>
      </View>

      <View style={styles.menu}>
        {ROWS.map((r) => (
          <TouchableOpacity
            key={r.id}
            style={styles.menuRow}
            onPress={() => router.push(r.route as '/analytics')}
            activeOpacity={0.7}
          >
            <Typography variant="body" weight="semiBold" color={theme.colors.text}>{r.label}</Typography>
            <Typography variant="bodySmall" color={theme.colors.textSecondary}>→</Typography>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
        <Typography variant="button" color={theme.colors.error}>Logout</Typography>
      </TouchableOpacity>

      <Typography variant="caption" color={theme.colors.textSecondary} align="center" style={styles.footer}>
        TopupBase — Powering VTU agents
      </Typography>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  scroll: { flex: 1 },
  content: { paddingHorizontal: theme.spacing.lg, paddingTop: theme.spacing.md },
  profileCard: {
    alignItems: 'center',
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    shadowColor: theme.colors.secondary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  name: { marginTop: theme.spacing.sm },
  menu: { gap: theme.spacing.sm, marginBottom: theme.spacing.xl },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    shadowColor: theme.colors.secondary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  logoutBtn: {
    padding: theme.spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.error,
    borderRadius: theme.radius.md,
  },
  footer: { marginTop: theme.spacing.xl },
});
