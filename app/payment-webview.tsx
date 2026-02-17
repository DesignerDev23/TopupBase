import { theme } from '@/constants/theme';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { WebView } from 'react-native-webview';

export default function PaymentWebViewScreen() {
  const { url } = useLocalSearchParams<{ url?: string }>();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const webViewRef = useRef<WebView>(null);

  if (!url) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
            <Text style={styles.closeText}>Close</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Payment</Text>
        </View>
        <View style={styles.centered}>
          <Text style={styles.errorText}>Payment link is missing.</Text>
          <TouchableOpacity style={styles.button} onPress={() => router.back()}>
            <Text style={styles.buttonText}>Go back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const handleNavigationStateChange = (nav: { url?: string }) => {
    const u = (nav.url || '').toLowerCase();
    if (u.includes('success') || u.includes('callback') || u.includes('close') || u.includes('thank')) {
      router.back();
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <Text style={styles.closeText}>Close</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Complete payment</Text>
      </View>
      {loading && (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      )}
      <WebView
        ref={webViewRef}
        source={{ uri: url }}
        style={styles.webview}
        onLoadStart={() => setLoading(true)}
        onLoadEnd={() => setLoading(false)}
        onNavigationStateChange={handleNavigationStateChange}
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    paddingTop: 56,
  },
  closeBtn: { marginRight: theme.spacing.md },
  closeText: { fontFamily: theme.typography.fontFamilySemiBold, fontSize: 16, color: theme.colors.primary },
  title: { fontFamily: theme.typography.fontFamilyBold, fontSize: 18, color: theme.colors.text },
  loader: { position: 'absolute', left: 0, right: 0, top: 120, alignItems: 'center', zIndex: 1 },
  webview: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: theme.spacing.lg },
  errorText: { fontFamily: theme.typography.fontFamily, fontSize: 16, color: theme.colors.textSecondary, marginBottom: theme.spacing.lg },
  button: { backgroundColor: theme.colors.primary, paddingVertical: theme.spacing.md, paddingHorizontal: theme.spacing.xl, borderRadius: theme.radius.md },
  buttonText: { fontFamily: theme.typography.fontFamilyBold, fontSize: 16, color: '#fff' },
});
