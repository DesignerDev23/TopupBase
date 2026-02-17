import { theme } from '@/constants/theme';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

const LOW_BALANCE_THRESHOLD = 500;

interface LowBalanceBannerProps {
  balance: number;
  onFundPress?: () => void;
}

export function LowBalanceBanner({ balance, onFundPress }: LowBalanceBannerProps) {
  if (balance >= LOW_BALANCE_THRESHOLD) return null;

  return (
    <View style={styles.banner}>
      <Text style={styles.text}>
        Low wallet balance — fund now (₦{balance.toLocaleString()})
      </Text>
      {onFundPress && (
        <Text style={styles.cta} onPress={onFundPress}>
          Fund
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.lowBalance,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.sm,
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  text: {
    fontFamily: theme.typography.fontFamilySemiBold,
    fontSize: 14,
    color: '#fff',
    flex: 1,
  },
  cta: {
    fontFamily: theme.typography.fontFamilyBold,
    fontSize: 14,
    color: '#fff',
    textDecorationLine: 'underline',
  },
});

export { LOW_BALANCE_THRESHOLD };

