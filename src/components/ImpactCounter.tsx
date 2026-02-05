// ============================================================
// Live Impact Counter — "$X raised · Y impact"
// ============================================================
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, useColorScheme } from 'react-native';
import { useDonationStore } from '../stores/donationStore';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';

export default function ImpactCounter() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const totalRaised = useDonationStore((s) => s.totalRaised);
  const impactCount = useDonationStore((s) => s.impactCount);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const prevTotal = useRef(totalRaised);

  // Bounce animation when total changes
  useEffect(() => {
    if (totalRaised !== prevTotal.current) {
      prevTotal.current = totalRaised;
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [totalRaised, scaleAnim]);

  const formatCurrency = (amount: number): string => {
    if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(1)}M`;
    if (amount >= 1_000) return `$${(amount / 1_000).toFixed(1)}K`;
    return `$${amount.toLocaleString()}`;
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: isDark
            ? 'rgba(30, 41, 59, 0.9)'
            : 'rgba(255, 255, 255, 0.9)',
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      <View style={styles.statGroup}>
        <Text style={[styles.amount, { color: COLORS.success[400] }]}>
          {formatCurrency(totalRaised)}
        </Text>
        <Text
          style={[
            styles.label,
            { color: isDark ? COLORS.text.secondary : COLORS.text.muted },
          ]}
        >
          raised
        </Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.statGroup}>
        <Text
          style={[
            styles.amount,
            { color: isDark ? COLORS.accent[400] : COLORS.accent[600] },
          ]}
        >
          {impactCount}
        </Text>
        <Text
          style={[
            styles.label,
            { color: isDark ? COLORS.text.secondary : COLORS.text.muted },
          ]}
        >
          impact
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.xl,
    alignSelf: 'center',
    marginVertical: SPACING.sm,
  },
  statGroup: {
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
  },
  amount: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '800',
  },
  label: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 2,
  },
  divider: {
    width: 1,
    height: 32,
    backgroundColor: COLORS.text.muted,
    opacity: 0.3,
  },
});
