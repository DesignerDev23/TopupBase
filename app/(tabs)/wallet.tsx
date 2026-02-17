import { AppHeader } from '@/components/AppHeader';
import { LowBalanceBanner } from '@/components/LowBalanceBanner';
import { Card } from '@/components/ui/Card';
import { Typography } from '@/components/ui/Typography';
import { theme } from '@/constants/theme';
import { walletApi } from '@/lib/api';
import { formatFromNow } from '@/lib/formatFromNow';
import { parseWalletLedgerResponse, type WalletLedgerEntry } from '@/lib/normalizeWalletLedger';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    RefreshControl,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function WalletScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [balance, setBalance] = useState(0);
  const [ledger, setLedger] = useState<WalletLedgerEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchWallet = useCallback(async () => {
    try {
      const [balanceRes, ledgerRes] = await Promise.allSettled([
        walletApi.getBalance(),
        walletApi.getLedger({ limit: 50 }),
      ]);
      if (balanceRes.status === 'fulfilled') {
        const d = balanceRes.value.data as { balance?: number; data?: { balance?: number } };
        setBalance(d?.balance ?? d?.data?.balance ?? 0);
      }
      if (ledgerRes.status === 'fulfilled') {
        const list = parseWalletLedgerResponse(ledgerRes.value.data);
        setLedger(list);
      }
    } catch (_) {
      // ignore
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  React.useEffect(() => {
    fetchWallet();
  }, [fetchWallet]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchWallet();
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <AppHeader title="Wallet" subtitle="Balance & history" />
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AppHeader title="Wallet" subtitle="Balance & history" />
      <LowBalanceBanner balance={balance} onFundPress={() => router.push('/fund-wallet')} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + theme.spacing.xl }]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.colors.primary]} />
        }
        showsVerticalScrollIndicator={false}
      >
      <View style={styles.heroWrap}>
        <View style={styles.heroAccent} />
        <Card style={styles.heroCard} padded>
          <Typography variant="caption" color={theme.colors.textSecondary}>Available balance</Typography>
          <Typography variant="hero" color={theme.colors.primary} style={styles.heroAmount}>
            ₦{balance.toLocaleString()}
          </Typography>
          <TouchableOpacity
            style={styles.fundCta}
            onPress={() => router.push('/fund-wallet')}
            activeOpacity={0.8}
          >
            <Typography variant="button" color="#fff">Fund wallet</Typography>
          </TouchableOpacity>
        </Card>
      </View>

      <Typography variant="label" color={theme.colors.text} style={styles.sectionTitle}>
        Wallet history
      </Typography>
      {ledger.length === 0 ? (
        <Card padded>
          <Typography variant="bodySmall" color={theme.colors.textSecondary} align="center">
            No wallet history yet
          </Typography>
        </Card>
      ) : (
        <View style={styles.ledgerList}>
          {ledger.map((entry) => {
            const isCredit = entry.type === 'credit';
            return (
              <View key={entry.id} style={styles.cardWrap}>
                <View style={[styles.txIconBox, isCredit ? styles.txIconBoxCredit : styles.txIconBoxDebit]}>
                  <MaterialCommunityIcons
                    name={isCredit ? 'arrow-down' : 'arrow-up'}
                    size={18}
                    color={isCredit ? theme.colors.success : theme.colors.error}
                  />
                </View>
                <View style={styles.txBody}>
                  <Typography variant="bodySmall" weight="semiBold" color={theme.colors.text} numberOfLines={1}>
                    {entry.description}
                  </Typography>
                  <Typography variant="caption" color={theme.colors.textSecondary}>
                    {formatFromNow(entry.createdAt)}
                  </Typography>
                </View>
                <View style={styles.txRight}>
                  <Typography
                    variant="bodySmall"
                    weight="bold"
                    color={isCredit ? theme.colors.success : theme.colors.error}
                  >
                    {isCredit ? '+' : '-'}₦{Math.abs(entry.amount).toLocaleString()}
                  </Typography>
                  <View style={[styles.badge, isCredit && styles.badgeSuccess]}>
                    <Typography variant="caption" color={isCredit ? theme.colors.success : theme.colors.textSecondary}>
                      {entry.type}
                    </Typography>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  scroll: { flex: 1 },
  content: { paddingHorizontal: theme.spacing.lg, paddingTop: theme.spacing.md },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  heroWrap: {
    flexDirection: 'row',
    borderRadius: theme.radius.lg,
    overflow: 'hidden',
    marginBottom: theme.spacing.lg,
  },
  heroAccent: {
    width: 4,
    backgroundColor: theme.colors.primary,
  },
  heroCard: {
    flex: 1,
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
  },
  heroAmount: { marginTop: 4, marginBottom: theme.spacing.md },
  fundCta: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.md,
  },
  sectionTitle: { marginBottom: theme.spacing.sm },
  ledgerList: {},
  cardWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: theme.spacing.sm + 4,
    marginBottom: theme.spacing.sm,
  },
  txIconBox: {
    width: 40,
    height: 40,
    borderRadius: theme.radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.sm,
  },
  txIconBoxCredit: {
    backgroundColor: `${theme.colors.success}18`,
  },
  txIconBoxDebit: {
    backgroundColor: `${theme.colors.error}18`,
  },
  txBody: { flex: 1, minWidth: 0 },
  txRight: { alignItems: 'flex-end' },
  badge: {
    marginTop: 2,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.border,
  },
  badgeSuccess: { backgroundColor: `${theme.colors.success}20` },
});
