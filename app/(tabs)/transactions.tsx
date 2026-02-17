import { AppHeader } from '@/components/AppHeader';
import { Card } from '@/components/ui/Card';
import { Typography } from '@/components/ui/Typography';
import { theme } from '@/constants/theme';
import { transactionsApi } from '@/lib/api';
import { formatFromNow } from '@/lib/formatFromNow';
import { parseTransactionsResponse, type TransactionNormalized } from '@/lib/normalizeTransactions';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    RefreshControl,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Filter = 'all' | 'today' | 'week' | 'month';

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This week' },
  { id: 'month', label: 'This month' },
];

export default function TransactionsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [list, setList] = useState<TransactionNormalized[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');

  const fetchTx = useCallback(async () => {
    try {
      const { data } = await transactionsApi.list({ limit: 100 });
      const arr = parseTransactionsResponse(data);
      setList(arr);
    } catch (_) {
      setList([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  React.useEffect(() => {
    fetchTx();
  }, [fetchTx]);

  const filtered = React.useMemo(() => {
    if (filter === 'all') return list;
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;
    return list.filter((t) => {
      const d = new Date(t.createdAt).getTime();
      if (filter === 'today') return now - d < day;
      if (filter === 'week') return now - d < 7 * day;
      if (filter === 'month') return now - d < 30 * day;
      return true;
    });
  }, [list, filter]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTx();
  };

  const openReceipt = (t: TransactionNormalized) => {
    router.push({
      pathname: '/receipt',
      params: {
        ref: t.reference,
        amount: String(t.amount),
        type: t.type,
        status: t.status,
        date: t.createdAt,
        number: t.recipient ?? '',
        network: t.provider ?? undefined,
      },
    });
  };

  const contentBottom = insets.bottom + theme.spacing.xl;

  return (
    <View style={styles.container}>
      <AppHeader title="Transactions" subtitle="Your transaction history" />

      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f.id}
            style={[styles.filterChip, filter === f.id && styles.filterChipActive]}
            onPress={() => setFilter(f.id)}
            activeOpacity={0.8}
          >
            <Typography
              variant="bodySmall"
              weight={filter === f.id ? 'semiBold' : 'regular'}
              color={filter === f.id ? '#fff' : theme.colors.text}
            >
              {f.label}
            </Typography>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.list, { paddingBottom: contentBottom }]}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.colors.primary]} />
          }
          ListEmptyComponent={
            <Card padded>
              <Typography variant="bodySmall" color={theme.colors.textSecondary} align="center">
                No transactions
              </Typography>
            </Card>
          }
          renderItem={({ item }) => (
            <Pressable onPress={() => openReceipt(item)} style={({ pressed }) => [styles.cardWrap, pressed && styles.cardPressed]}>
              <View style={[styles.txIconBox, item.isCredit ? styles.txIconBoxCredit : styles.txIconBoxDebit]}>
                <MaterialCommunityIcons
                  name={item.isCredit ? 'arrow-down' : 'arrow-up'}
                  size={18}
                  color={item.isCredit ? theme.colors.success : theme.colors.error}
                />
              </View>
              <View style={styles.txBody}>
                <Typography variant="bodySmall" weight="semiBold" color={theme.colors.text}>{item.type}</Typography>
                <Typography variant="caption" color={theme.colors.textSecondary}>
                  {formatFromNow(item.createdAt)}
                </Typography>
              </View>
              <View style={styles.txRight}>
                <Typography
                  variant="bodySmall"
                  weight="bold"
                  color={item.isCredit ? theme.colors.success : theme.colors.error}
                >
                  {item.isCredit ? '+' : '-'}₦{item.amount?.toLocaleString() ?? '0'}
                </Typography>
                <View style={[styles.badge, item.status === 'success' && styles.badgeSuccess]}>
                  <Typography variant="caption" color={item.status === 'success' ? theme.colors.success : theme.colors.textSecondary}>
                    {item.status}
                  </Typography>
                </View>
              </View>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  filterRow: { flexDirection: 'row', paddingHorizontal: theme.spacing.lg, marginTop: theme.spacing.md, marginBottom: theme.spacing.md, gap: 8 },
  filterChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surface,
  },
  filterChipActive: { backgroundColor: theme.colors.primary },
  list: { paddingHorizontal: theme.spacing.lg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  cardWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: theme.spacing.sm + 4,
    marginBottom: theme.spacing.sm,
  },
  cardPressed: { opacity: 0.9 },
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
