import { ReceiptView } from '@/components/receipt/ReceiptView';
import { theme } from '@/constants/theme';
import * as Print from 'expo-print';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Platform,
    Pressable,
    ScrollView,
    Share,
    StyleSheet,
    Text,
    View,
} from 'react-native';

export default function ReceiptScreen() {
  const params = useLocalSearchParams<{
    ref?: string;
    amount?: string;
    type?: string;
    status?: string;
    date?: string;
    number?: string;
    network?: string;
  }>();
  const router = useRouter();
  const [downloading, setDownloading] = useState(false);

  const receiptData = {
    reference: params.ref ?? '—',
    amount: Number(params.amount) || 0,
    type: params.type ?? 'Transaction',
    status: params.status ?? 'success',
    date: params.date ?? new Date().toISOString(),
    number: params.number ?? '—',
    network: params.network,
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' });
    } catch {
      return dateStr;
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `TopupBase receipt\nRef: ${receiptData.reference}\nAmount: ₦${receiptData.amount.toLocaleString()}\nType: ${receiptData.type}\nStatus: ${receiptData.status}\nDate: ${formatDate(receiptData.date)}`,
        title: 'Receipt',
      });
    } catch (_) {
      // user cancelled or error
    }
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const html = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <title>TopupBase Receipt</title>
            <style>
              body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 24px; max-width: 320px; margin: 0 auto; color: #111; }
              .brand { font-size: 22px; font-weight: 700; color: #FF7A00; margin-bottom: 4px; }
              .tagline { font-size: 12px; color: #6B7280; margin-bottom: 20px; }
              .amount { font-size: 26px; font-weight: 700; margin: 16px 0 8px; }
              .status { display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 600; margin-bottom: 20px; }
              .status.success { background: rgba(16,185,129,0.2); color: #10B981; }
              .row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f3f4f6; font-size: 14px; }
              .row:last-of-type { border-bottom: none; }
              .label { color: #6B7280; }
              .value { font-weight: 600; }
              .footer { text-align: center; color: #6B7280; font-size: 12px; margin-top: 24px; }
            </style>
          </head>
          <body>
            <div class="brand">TOPUPBASE</div>
            <div class="tagline">Transaction receipt</div>
            <div class="amount">₦${receiptData.amount.toLocaleString()}</div>
            <div class="status ${receiptData.status === 'success' ? 'success' : ''}">${receiptData.status}</div>
            <div class="row"><span class="label">Type</span><span class="value">${receiptData.type}</span></div>
            ${receiptData.network ? `<div class="row"><span class="label">Network</span><span class="value">${receiptData.network}</span></div>` : ''}
            <div class="row"><span class="label">Number</span><span class="value">${receiptData.number}</span></div>
            <div class="row"><span class="label">Date</span><span class="value">${formatDate(receiptData.date)}</span></div>
            <div class="row"><span class="label">Reference</span><span class="value">${receiptData.reference}</span></div>
            <div class="footer">Thank you for your business</div>
          </body>
        </html>
      `;
      const { uri } = await Print.printToFileAsync({
        html,
        base64: false,
      });

      const isSharingAvailable = await Sharing.isAvailableAsync();
      if (isSharingAvailable) {
        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Save receipt',
          UTI: Platform.OS === 'ios' ? 'com.adobe.pdf' : undefined,
        });
      } else {
        await Share.share({
          message: `TopupBase receipt\nRef: ${receiptData.reference}\nAmount: ₦${receiptData.amount.toLocaleString()}\nType: ${receiptData.type}\nStatus: ${receiptData.status}`,
          title: 'Receipt',
          url: Platform.OS !== 'web' ? uri : undefined,
        });
      }
    } catch (e) {
      console.warn('Receipt download error', e);
      Alert.alert('Could not save receipt', 'Try sharing instead.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={({ pressed }) => [pressed && styles.headerPressed]}>
          <Text style={styles.back}>Close</Text>
        </Pressable>
        <Text style={styles.title}>Transaction details</Text>
        <View style={styles.headerSpacer} />
      </View>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <ReceiptView
          data={{
            ...receiptData,
            number: receiptData.number,
          }}
          onDownload={downloading ? undefined : handleDownload}
          onShare={handleShare}
        />
        {downloading && (
          <View style={styles.downloadingWrap}>
            <ActivityIndicator size="small" color={theme.colors.primary} />
            <Text style={styles.downloadingText}>Preparing PDF…</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.lg,
    paddingTop: 56,
    paddingBottom: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerPressed: { opacity: 0.7 },
  back: { fontFamily: theme.typography.fontFamilySemiBold, fontSize: 16, color: theme.colors.primary },
  title: { fontFamily: theme.typography.fontFamilyBold, fontSize: 18, color: theme.colors.text },
  headerSpacer: { width: 60 },
  scroll: { paddingBottom: theme.spacing.xl },
  downloadingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.md,
  },
  downloadingText: { fontFamily: theme.typography.fontFamily, fontSize: 14, color: theme.colors.textSecondary },
});
