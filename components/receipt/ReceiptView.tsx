import { theme } from '@/constants/theme';
import type { ReceiptData } from '@/types/api';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ReceiptViewProps {
  data: ReceiptData;
  onDownload?: () => void;
  onShare?: () => void;
  showActions?: boolean;
}

export function ReceiptView({ data, onDownload, onShare, showActions = true }: ReceiptViewProps) {
  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleString('en-NG', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    } catch {
      return dateStr;
    }
  };

  const amount = Number(data.amount) || 0;
  const isSuccess = (data.status ?? '').toLowerCase() === 'success';

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.brandBlock}>
          <Text style={styles.brand}>TOPUPBASE</Text>
          <Text style={styles.tagline}>Transaction receipt</Text>
        </View>

        <View style={styles.amountBlock}>
          <Text style={styles.amountLabel}>Amount</Text>
          <Text style={styles.amountValue}>₦{amount.toLocaleString()}</Text>
          <View style={[styles.statusBadge, isSuccess ? styles.statusSuccess : styles.statusOther]}>
            <Text style={[styles.statusText, isSuccess && styles.statusTextSuccess]}>{data.status ?? '—'}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.details}>
          <Row label="Type" value={data.type ?? 'Transaction'} />
          {data.network ? <Row label="Network" value={data.network} /> : null}
          {data.number && data.number !== '—' ? <Row label="Number" value={data.number} /> : null}
          <Row label="Date" value={formatDate(data.date)} />
          <Row label="Reference" value={data.reference ?? '—'} />
        </View>

        <View style={styles.divider} />
        <Text style={styles.footer}>Thank you for your business</Text>
      </View>

      {showActions && (onDownload || onShare) && (
        <View style={styles.actions}>
          {onDownload && (
            <TouchableOpacity style={styles.primaryButton} onPress={onDownload} activeOpacity={0.8}>
              <Text style={styles.primaryButtonText}>Download receipt</Text>
            </TouchableOpacity>
          )}
          {onShare && (
            <TouchableOpacity style={styles.secondaryButton} onPress={onShare} activeOpacity={0.8}>
              <Text style={styles.secondaryButtonText}>Share</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue} numberOfLines={1} ellipsizeMode="tail">{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.xl,
    alignItems: 'center',
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    width: '100%',
    maxWidth: 360,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  brandBlock: {
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  brand: {
    fontFamily: theme.typography.fontFamilyBold,
    fontSize: 24,
    color: theme.colors.primary,
    letterSpacing: 0.5,
  },
  tagline: {
    fontFamily: theme.typography.fontFamily,
    fontSize: 13,
    color: theme.colors.textSecondary,
    marginTop: 4,
  },
  amountBlock: {
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  amountLabel: {
    fontFamily: theme.typography.fontFamily,
    fontSize: 12,
    color: theme.colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  amountValue: {
    fontFamily: theme.typography.fontFamilyBold,
    fontSize: 28,
    color: theme.colors.text,
    marginTop: 4,
  },
  statusBadge: {
    marginTop: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.border,
  },
  statusSuccess: {
    backgroundColor: `${theme.colors.success}20`,
  },
  statusOther: {},
  statusText: {
    fontFamily: theme.typography.fontFamilySemiBold,
    fontSize: 12,
    color: theme.colors.textSecondary,
    textTransform: 'capitalize',
  },
  statusTextSuccess: {
    color: theme.colors.success,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: theme.spacing.md,
  },
  details: {
    gap: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    gap: theme.spacing.sm,
  },
  rowLabel: {
    fontFamily: theme.typography.fontFamily,
    fontSize: 14,
    color: theme.colors.textSecondary,
    flexShrink: 0,
  },
  rowValue: {
    fontFamily: theme.typography.fontFamilySemiBold,
    fontSize: 14,
    color: theme.colors.text,
    flex: 1,
    textAlign: 'right',
  },
  footer: {
    fontFamily: theme.typography.fontFamily,
    fontSize: 12,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  actions: {
    width: '100%',
    maxWidth: 360,
    marginTop: theme.spacing.xl,
    gap: theme.spacing.sm,
  },
  primaryButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.md,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
  },
  primaryButtonText: {
    fontFamily: theme.typography.fontFamilyBold,
    fontSize: 16,
    color: '#fff',
  },
  secondaryButton: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  secondaryButtonText: {
    fontFamily: theme.typography.fontFamilySemiBold,
    fontSize: 16,
    color: theme.colors.text,
  },
});
