import { Card } from '@/components/ui/Card';
import { theme } from '@/constants/theme';
import { analyticsApi, transactionsApi, walletApi } from '@/lib/api';
import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Dimensions, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

const { width } = Dimensions.get('window');
const chartWidth = width - theme.spacing.md * 4;
const barMaxHeight = 120;

export default function AnalyticsScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [balance, setBalance] = useState(0);
  const [todaySales, setTodaySales] = useState(0);
  const [todayProfit, setTodayProfit] = useState(0);
  const [weekProfit, setWeekProfit] = useState(0);
  const [monthProfit, setMonthProfit] = useState(0);
  const [txByDay, setTxByDay] = useState<number[]>([]);
  const [topService, setTopService] = useState<string>('—');

  const fetchAnalytics = useCallback(async () => {
    try {
      const [balanceRes, txRes, analyticsRes] = await Promise.allSettled([
        walletApi.getBalance(),
        transactionsApi.list({ limit: 200 }),
        analyticsApi.dashboard(),
      ]);

      if (balanceRes.status === 'fulfilled') {
        const d = balanceRes.value.data as { balance?: number; data?: { balance?: number } };
        setBalance(d?.balance ?? d?.data?.balance ?? 0);
      }

      const list = (txRes.status === 'fulfilled' && (txRes.value.data as { data?: { transactions?: { type: string; amount: number; profit?: number; createdAt: string }[] }; transactions?: { type: string; amount: number; profit?: number; createdAt: string }[] }))?.data?.transactions
        ?? (txRes.status === 'fulfilled' && (txRes.value.data as { transactions?: { type: string; amount: number; profit?: number; createdAt: string }[] }))?.transactions ?? [];

      if (Array.isArray(list)) {
        const last7 = [0, 0, 0, 0, 0, 0, 0];
        const typeTotals: Record<string, number> = {};
        const today = new Date().toDateString();
        let todayS = 0;
        let todayP = 0;
        let weekP = 0;
        let monthP = 0;
        list.forEach((t) => {
          const d = new Date(t.createdAt);
          const dayIdx = 6 - Math.min(6, Math.floor((Date.now() - d.getTime()) / (24 * 60 * 60 * 1000)));
          if (dayIdx >= 0) last7[dayIdx] += t.amount ?? 0;
          typeTotals[t.type] = (typeTotals[t.type] ?? 0) + (t.amount ?? 0);
          if (d.toDateString() === today) {
            todayS += t.amount ?? 0;
            todayP += t.profit ?? 0;
          }
          const diff = (Date.now() - d.getTime()) / (1000 * 60 * 60 * 24);
          if (diff <= 7) weekP += t.profit ?? 0;
          if (diff <= 30) monthP += t.profit ?? 0;
        });
        setTxByDay(last7);
        const top = Object.entries(typeTotals).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—';
        setTopService(top);
        setTodaySales((s) => s || todayS);
        setTodayProfit((p) => p || todayP);
        setWeekProfit((w) => w || weekP);
        setMonthProfit((m) => m || monthP);
      }

      if (analyticsRes.status === 'fulfilled') {
        const d = analyticsRes.value.data as Record<string, unknown>;
        if (d) {
          setTodaySales((s) => s || Number(d.todaySales ?? d.today_sales ?? 0));
          setTodayProfit((p) => p || Number(d.todayProfit ?? d.today_profit ?? 0));
          setWeekProfit((w) => w || Number(d.weekProfit ?? d.week_profit ?? 0));
          setMonthProfit((m) => m || Number(d.monthProfit ?? d.month_profit ?? 0));
        }
      }
    } catch (_) {
      // ignore
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  React.useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchAnalytics();
  };

  const maxBar = Math.max(1, ...txByDay);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.colors.primary]} />}
    >
      <View style={styles.header}>
        <Text style={styles.back} onPress={() => router.back()}>← Back</Text>
        <Text style={styles.title}>Business analytics</Text>
        <Text style={styles.subtitle}>Revenue & profit charts</Text>
      </View>

      <Card style={styles.card}>
        <Text style={styles.cardLabel}>Wallet balance</Text>
        <Text style={styles.cardValue}>₦{balance.toLocaleString()}</Text>
      </Card>

      <Text style={styles.sectionTitle}>Profit overview</Text>
      <View style={styles.profitGrid}>
        <Card style={styles.profitCard}>
          <Text style={styles.profitLabel}>Today</Text>
          <Text style={styles.profitValue}>₦{todayProfit.toLocaleString()}</Text>
        </Card>
        <Card style={styles.profitCard}>
          <Text style={styles.profitLabel}>This week</Text>
          <Text style={styles.profitValue}>₦{weekProfit.toLocaleString()}</Text>
        </Card>
        <Card style={styles.profitCard}>
          <Text style={styles.profitLabel}>This month</Text>
          <Text style={styles.profitValue}>₦{monthProfit.toLocaleString()}</Text>
        </Card>
      </View>

      <Text style={styles.sectionTitle}>Daily transactions (last 7 days)</Text>
      <Card style={styles.chartCard}>
        <View style={styles.chartRow}>
          {txByDay.map((val, i) => (
            <View key={i} style={styles.barWrap}>
              <View
                style={[
                  styles.bar,
                  {
                    height: maxBar ? (val / maxBar) * barMaxHeight : 0,
                  },
                ]}
              />
              <Text style={styles.barLabel}>{val > 0 ? (val / 1000).toFixed(0) + 'k' : ''}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Text style={styles.sectionTitle}>Most sold service</Text>
      <Card>
        <Text style={styles.topService}>{topService}</Text>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  content: { paddingBottom: theme.spacing.xl },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background },
  header: { padding: theme.spacing.md, paddingTop: 56 },
  back: { fontFamily: theme.typography.fontFamilySemiBold, fontSize: 16, color: theme.colors.primary, marginBottom: 4 },
  title: { fontFamily: theme.typography.fontFamilyBold, fontSize: 24, color: theme.colors.text },
  subtitle: { fontFamily: theme.typography.fontFamily, fontSize: 14, color: theme.colors.textSecondary, marginTop: 4 },
  card: { marginHorizontal: theme.spacing.md, marginTop: theme.spacing.md },
  cardLabel: { fontFamily: theme.typography.fontFamily, fontSize: 14, color: theme.colors.textSecondary },
  cardValue: { fontFamily: theme.typography.fontFamilyBold, fontSize: 24, color: theme.colors.primary, marginTop: 4 },
  sectionTitle: { fontFamily: theme.typography.fontFamilySemiBold, fontSize: 18, color: theme.colors.text, marginHorizontal: theme.spacing.md, marginTop: theme.spacing.lg, marginBottom: theme.spacing.sm },
  profitGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: theme.spacing.md, gap: theme.spacing.sm },
  profitCard: { flex: 1, minWidth: '30%' },
  profitLabel: { fontFamily: theme.typography.fontFamily, fontSize: 12, color: theme.colors.textSecondary },
  profitValue: { fontFamily: theme.typography.fontFamilyBold, fontSize: 16, color: theme.colors.text, marginTop: 2 },
  chartCard: { marginHorizontal: theme.spacing.md, paddingVertical: theme.spacing.lg },
  chartRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', height: barMaxHeight + 24 },
  barWrap: { alignItems: 'center', flex: 1 },
  bar: { width: 20, backgroundColor: theme.colors.primary, borderRadius: 4, minHeight: 4 },
  barLabel: { fontFamily: theme.typography.fontFamily, fontSize: 10, color: theme.colors.textSecondary, marginTop: 4 },
  topService: { fontFamily: theme.typography.fontFamilyBold, fontSize: 18, color: theme.colors.text },
});
