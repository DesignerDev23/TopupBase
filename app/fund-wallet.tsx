import { theme } from '@/constants/theme';
import { walletApi } from '@/lib/api';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Toast from 'react-native-toast-message';

export default function FundWalletScreen() {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const quickAmounts = [1000, 2000, 5000, 10000, 20000, 50000];

  const handleFund = async () => {
    const num = Number(amount.replace(/,/g, ''));
    if (!num || num < 100) {
      Toast.show({ type: 'error', text1: 'Enter at least ₦100' });
      return;
    }
    setLoading(true);
    try {
      const { data } = await walletApi.initializePaystack(num);
      const authorizationUrl =
        (data as { authorizationUrl?: string })?.authorizationUrl
        ?? (data as { data?: { authorizationUrl: string } })?.data?.authorizationUrl;
      if (authorizationUrl) {
        Toast.show({ type: 'success', text1: 'Complete payment in the app' });
        router.push({ pathname: '/payment-webview', params: { url: authorizationUrl } });
      } else {
        Toast.show({ type: 'error', text1: 'Payment link not received' });
      }
    } catch (err: unknown) {
      const message = err && typeof err === 'object' && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : 'Failed to initialize payment';
      Toast.show({ type: 'error', text1: message || 'Failed to initialize payment' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Fund wallet</Text>
        <Text style={styles.subtitle}>Add money via Paystack</Text>
      </View>

      <Text style={styles.label}>Amount (₦)</Text>
      <TextInput
        style={styles.input}
        placeholder="0"
        placeholderTextColor={theme.colors.textSecondary}
        value={amount}
        onChangeText={(t) => setAmount(t.replace(/[^0-9]/g, ''))}
        keyboardType="number-pad"
      />

      <View style={styles.quickRow}>
        {quickAmounts.map((a) => (
          <TouchableOpacity
            key={a}
            style={styles.quickBtn}
            onPress={() => setAmount(String(a))}
          >
            <Text style={styles.quickText}>₦{(a / 1000).toFixed(0)}k</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleFund}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Continue to Paystack</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background, padding: theme.spacing.lg, paddingTop: 56 },
  header: { marginBottom: theme.spacing.xl },
  title: { fontFamily: theme.typography.fontFamilyBold, fontSize: 24, color: theme.colors.text },
  subtitle: { fontFamily: theme.typography.fontFamily, fontSize: 14, color: theme.colors.textSecondary, marginTop: 4 },
  label: { fontFamily: theme.typography.fontFamilySemiBold, fontSize: 14, color: theme.colors.text, marginBottom: 8 },
  input: {
    fontFamily: theme.typography.fontFamily,
    fontSize: 24,
    color: theme.colors.text,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm, marginBottom: theme.spacing.xl },
  quickBtn: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.md,
  },
  quickText: { fontFamily: theme.typography.fontFamilySemiBold, fontSize: 14, color: theme.colors.text },
  button: { backgroundColor: theme.colors.primary, borderRadius: theme.radius.md, paddingVertical: theme.spacing.md, alignItems: 'center' },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { fontFamily: theme.typography.fontFamilyBold, fontSize: 16, color: '#fff' },
});
