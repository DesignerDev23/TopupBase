import { AppHeader } from '@/components/AppHeader';
import { LowBalanceBanner } from '@/components/LowBalanceBanner';
import { Card } from '@/components/ui/Card';
import { Typography } from '@/components/ui/Typography';
import { theme } from '@/constants/theme';
import { analyticsApi, transactionsApi, walletApi } from '@/lib/api';
import { formatFromNow } from '@/lib/formatFromNow';
import { parseTransactionsResponse, type TransactionNormalized } from '@/lib/normalizeTransactions';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
const H_PAD = theme.spacing.lg;
const CARD_GAP = theme.spacing.sm;

const QUICK_ACTIONS = [
  { id: 'airtime', label: 'Airtime', icon: 'phone-outline' as const },
  { id: 'data', label: 'Data', icon: 'wifi' as const },
  { id: 'electricity', label: 'Electricity', icon: 'flash-outline' as const },
  { id: 'cable', label: 'Cable', icon: 'television' as const },
];

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [balance, setBalance] = useState<number>(0);
  const [todaySales, setTodaySales] = useState(0);
  const [todayProfit, setTodayProfit] = useState(0);
  const [weekProfit, setWeekProfit] = useState(0);
  const [monthProfit, setMonthProfit] = useState(0);
  const [recentTx, setRecentTx] = useState<TransactionNormalized[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboard = useCallback(async () => {
    try {
      const [balanceRes, txRes, analyticsRes] = await Promise.allSettled([
        walletApi.getBalance(),
        transactionsApi.list({ limit: 10 }),
        analyticsApi.dashboard(),
      ]);

      if (balanceRes.status === 'fulfilled') {
        const data = balanceRes.value.data;
        const bal = typeof data === 'object' && data && 'balance' in data
          ? (data as { balance: number }).balance
          : (data as { data?: { balance: number } })?.data?.balance ?? 0;
        setBalance(bal);
      }

      if (txRes.status === 'fulfilled') {
        const list = parseTransactionsResponse(txRes.value.data);
        setRecentTx(list.slice(0, 5));
      }

      if (analyticsRes.status === 'fulfilled') {
        const d = analyticsRes.value.data as Record<string, unknown> | undefined;
        if (d) {
          setTodaySales(Number(d.todaySales ?? d.today_sales ?? 0));
          setTodayProfit(Number(d.todayProfit ?? d.today_profit ?? 0));
          setWeekProfit(Number(d.weekProfit ?? d.week_profit ?? 0));
          setMonthProfit(Number(d.monthProfit ?? d.month_profit ?? 0));
        }
      }

      if (txRes.status === 'fulfilled' && analyticsRes.status !== 'fulfilled') {
        const list = parseTransactionsResponse(txRes.value.data);
        const today = new Date().toDateString();
        let sales = 0;
        let profit = 0;
        let weekP = 0;
        let monthP = 0;
        list.forEach((t) => {
          const d = new Date(t.createdAt).toDateString();
          if (d === today) {
            sales += t.amount;
            profit += (t as { profit?: number }).profit ?? 0;
          }
          const diff = (Date.now() - new Date(t.createdAt).getTime()) / (1000 * 60 * 60 * 24);
          if (diff <= 7) weekP += (t as { profit?: number }).profit ?? 0;
          if (diff <= 30) monthP += (t as { profit?: number }).profit ?? 0;
        });
        setTodaySales((s) => s || sales);
        setTodayProfit((p) => p || profit);
        setWeekProfit((w) => w || weekP);
        setMonthProfit((m) => m || monthP);
      }
    } catch (_) {
      // ignore
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  React.useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading) {
    return (
      <View style={styles.container}>
        <AppHeader title="Dashboard" subtitle="Powering VTU agents" />
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AppHeader title="Dashboard" subtitle="Powering VTU agents" />
      <LowBalanceBanner balance={balance} onFundPress={() => router.push('/fund-wallet')} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + theme.spacing.xl }]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.colors.primary]} />
        }
        showsVerticalScrollIndicator={false}
      >
      {/* Hero balance card — redesigned */}
      <View style={styles.heroCardWrap}>
        <View style={styles.heroCardInner}>
          <View style={styles.heroCardTop}>
            <Typography variant="overline" color="rgba(255,255,255,0.85)">
              AVAILABLE BALANCE
            </Typography>
            <View style={styles.heroBalanceRow}>
              <Typography variant="hero" color="#fff" style={styles.heroBalanceAmount}>
                ₦{balance.toLocaleString()}
              </Typography>
            </View>
          </View>
          <TouchableOpacity
            style={styles.heroFundCta}
            onPress={() => router.push('/fund-wallet')}
            activeOpacity={0.9}
          >
            <MaterialCommunityIcons name="plus-circle-outline" size={20} color="#fff" />
            <Typography variant="button" color="#fff" style={styles.heroFundCtaText}>
              Fund wallet
            </Typography>
          </TouchableOpacity>
        </View>
      </View>

      {/* Profit stats */}
      <Typography variant="label" color={theme.colors.text} style={styles.sectionTitle}>
        Profit & sales
      </Typography>
      <View style={styles.statsGrid}>
        <Card style={styles.statCard} padded>
          <Typography variant="caption" color={theme.colors.textSecondary}>Today&apos;s profit</Typography>
          <Typography variant="h2" color={theme.colors.success} style={styles.statValue}>
            ₦{todayProfit.toLocaleString()}
          </Typography>
        </Card>
        <Card style={styles.statCard} padded>
          <Typography variant="caption" color={theme.colors.textSecondary}>Today&apos;s sales</Typography>
          <Typography variant="h2" color={theme.colors.text} style={styles.statValue}>
            ₦{todaySales.toLocaleString()}
          </Typography>
        </Card>
        <Card style={styles.statCard} padded>
          <Typography variant="caption" color={theme.colors.textSecondary}>This week</Typography>
          <Typography variant="h2" color={theme.colors.text} style={styles.statValue}>
            ₦{weekProfit.toLocaleString()}
          </Typography>
        </Card>
        <Card style={styles.statCard} padded>
          <Typography variant="caption" color={theme.colors.textSecondary}>This month</Typography>
          <Typography variant="h2" color={theme.colors.text} style={styles.statValue}>
            ₦{monthProfit.toLocaleString()}
          </Typography>
        </Card>
      </View>

      {/* Quick sell */}
      <Typography variant="label" color={theme.colors.text} style={styles.sectionTitle}>
        Quick sell
      </Typography>
      <View style={styles.quickGrid}>
        {QUICK_ACTIONS.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.quickCard}
            onPress={() => router.push({ pathname: '/(tabs)/sell', params: { section: item.id } })}
            activeOpacity={0.8}
          >
            <View style={styles.quickIconWrap}>
              <MaterialCommunityIcons name={item.icon} size={22} color={theme.colors.primary} />
            </View>
            <Typography variant="caption" weight="semiBold" color={theme.colors.text} numberOfLines={1}>
              {item.label}
            </Typography>
          </TouchableOpacity>
        ))}
      </View>

      {/* Recent transactions */}
      <View style={styles.sectionRow}>
        <Typography variant="label" color={theme.colors.text}>
          Recent transactions
        </Typography>
        <Pressable onPress={() => router.push('/(tabs)/transactions')} hitSlop={12}>
          <Typography variant="bodySmall" weight="semiBold" color={theme.colors.primary}>
            See all
          </Typography>
        </Pressable>
      </View>

      {recentTx.length === 0 ? (
        <Card padded>
          <Typography variant="bodySmall" color={theme.colors.textSecondary} align="center">
            No recent transactions
          </Typography>
        </Card>
      ) : (
        <View style={styles.txList}>
          {recentTx.map((t) => (
            <Pressable
              key={t.id}
              onPress={() =>
                router.push({
                  pathname: '/receipt',
                  params: {
                    ref: t.reference,
                    amount: String(t.amount),
                    type: t.type,
                    status: t.status,
                    date: t.createdAt,
                    number: t.recipient ?? '',
                  },
                })
              }
              style={({ pressed }) => [styles.txItem, pressed && styles.txItemPressed]}
            >
              <View style={[styles.txIconBox, t.isCredit ? styles.txIconBoxCredit : styles.txIconBoxDebit]}>
                <MaterialCommunityIcons
                  name={t.isCredit ? 'arrow-down' : 'arrow-up'}
                  size={18}
                  color={t.isCredit ? theme.colors.success : theme.colors.error}
                />
              </View>
              <View style={styles.txBody}>
                <Typography variant="bodySmall" weight="semiBold" color={theme.colors.text}>{t.type}</Typography>
                <Typography variant="caption" color={theme.colors.textSecondary}>
                  {formatFromNow(t.createdAt)}
                </Typography>
              </View>
              <View style={styles.txRight}>
                <Typography
                  variant="bodySmall"
                  weight="bold"
                  color={t.isCredit ? theme.colors.success : theme.colors.error}
                >
                  {t.isCredit ? '+' : '-'}₦{t.amount.toLocaleString()}
                </Typography>
                <View style={[styles.badge, t.status === 'success' && styles.badgeSuccess]}>
                  <Typography variant="caption" color={t.status === 'success' ? theme.colors.success : theme.colors.textSecondary}>
                    {t.status}
                  </Typography>
                </View>
              </View>
            </Pressable>
          ))}
        </View>
      )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: H_PAD,
    paddingTop: theme.spacing.md,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroCardWrap: {
    marginBottom: theme.spacing.lg,
    borderRadius: theme.radius.xl,
    overflow: 'hidden',
    backgroundColor: theme.colors.primary,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  heroCardInner: {
    padding: theme.spacing.lg,
    paddingVertical: theme.spacing.xl,
  },
  heroCardTop: {
    marginBottom: theme.spacing.lg,
  },
  heroBalanceRow: {
    marginTop: theme.spacing.xs,
  },
  heroBalanceAmount: {
    letterSpacing: -0.5,
  },
  heroFundCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingVertical: theme.spacing.sm + 4,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.full,
    alignSelf: 'flex-start',
  },
  heroFundCtaText: {
    marginTop: 0,
  },
  sectionTitle: {
    marginBottom: theme.spacing.sm,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CARD_GAP,
    marginBottom: theme.spacing.lg,
  },
  statCard: {
    width: (width - H_PAD * 2 - CARD_GAP) / 2,
    minWidth: 0,
  },
  statValue: {
    marginTop: 4,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  quickCard: {
    width: (width - H_PAD * 2 - theme.spacing.sm * 3) / 4,
    minWidth: 64,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: theme.spacing.xs + 2,
    alignItems: 'center',
    shadowColor: theme.colors.secondary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  quickIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: `${theme.colors.primary}14`,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  txList: {
    gap: theme.spacing.xs,
  },
  txItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: theme.spacing.sm + 4,
    marginBottom: theme.spacing.xs,
  },
  txItemPressed: {
    opacity: 0.9,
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
  txBody: {
    flex: 1,
    minWidth: 0,
  },
  txRight: {
    alignItems: 'flex-end',
  },
  badge: {
    marginTop: 2,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.border,
  },
  badgeSuccess: {
    backgroundColor: `${theme.colors.success}20`,
  },
});
