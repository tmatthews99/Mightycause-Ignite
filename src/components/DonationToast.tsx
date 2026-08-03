// ============================================================
// Donation Toast — slides in from top on new donations
// ============================================================
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  useColorScheme,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useDonationStore } from '../stores/donationStore';
import type { Donation } from '../types';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';

export default function DonationToast() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const donations = useDonationStore((s) => s.donations);
  const prevCount = useRef(donations.length);
  const [visibleDonation, setVisibleDonation] = useState<Donation | null>(null);
  const slideAnim = useRef(new Animated.Value(-120)).current;
  const dismissTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (donations.length > prevCount.current && donations.length > 0) {
      const latest = donations[0];
      showToast(latest);
    }
    prevCount.current = donations.length;
  }, [donations]);

  const showToast = (donation: Donation) => {
    if (dismissTimeout.current) clearTimeout(dismissTimeout.current);

    setVisibleDonation(donation);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    Animated.spring(slideAnim, {
      toValue: 60,
      friction: 8,
      tension: 60,
      useNativeDriver: true,
    }).start();

    dismissTimeout.current = setTimeout(() => {
      dismiss();
    }, 4000);
  };

  const dismiss = () => {
    Animated.timing(slideAnim, {
      toValue: -120,
      duration: 300,
      useNativeDriver: true,
    }).start(() => setVisibleDonation(null));
  };

  if (!visibleDonation) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateY: slideAnim }],
          backgroundColor: isDark ? COLORS.surface.card : COLORS.white,
        },
      ]}
    >
      <Pressable onPress={dismiss} style={styles.inner}>
        <View style={styles.iconContainer}>
          <Ionicons name="heart" size={20} color="#ef4444" />
        </View>
        <View style={styles.textContainer}>
          <Text
            style={[
              styles.title,
              { color: isDark ? COLORS.text.primary : COLORS.text.dark },
            ]}
            numberOfLines={1}
          >
            {visibleDonation.isAnonymous
              ? 'Anonymous'
              : visibleDonation.donorName}{' '}
            donated{' '}
            <Text style={styles.amount}>${visibleDonation.amount}</Text>
          </Text>
          {visibleDonation.message ? (
            <Text style={styles.message} numberOfLines={1}>
              {visibleDonation.message}
            </Text>
          ) : null}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: SPACING.md,
    right: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    zIndex: 9999,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  amount: {
    color: COLORS.success[500],
    fontWeight: '800',
  },
  message: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.muted,
    marginTop: 2,
  },
});
