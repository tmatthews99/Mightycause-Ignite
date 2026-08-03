// ============================================================
// Screen 2 — Money (Live Donations)
// ============================================================
import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Pressable,
  useColorScheme,
  Animated,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useDonationStore } from '../stores/donationStore';
import { HeroSkeleton, ListSkeleton } from '../components/SkeletonLoader';
import type { Donation } from '../types';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';

function DonationCard({ donation, isNew }: { donation: Donation; isNew: boolean }) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const fadeAnim = useRef(new Animated.Value(isNew ? 0 : 1)).current;
  const scaleAnim = useRef(new Animated.Value(isNew ? 0.9 : 1)).current;

  useEffect(() => {
    if (isNew) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 6,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isNew, fadeAnim, scaleAnim]);

  const timeAgo = (dateString: string) => {
    const diff = Date.now() - new Date(dateString).getTime();
    const minutes = Math.floor(diff / 60_000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <Animated.View
      style={[
        styles.card,
        {
          backgroundColor: isDark ? COLORS.surface.card : COLORS.white,
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      <View style={styles.cardHeader}>
        <View style={styles.donorInfo}>
          <View
            style={[
              styles.donorAvatar,
              { backgroundColor: COLORS.primary[100] },
            ]}
          >
            <Text style={styles.donorInitial}>
              {donation.isAnonymous
                ? '?'
                : donation.donorName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View>
            <Text
              style={[
                styles.donorName,
                { color: isDark ? COLORS.text.primary : COLORS.text.dark },
              ]}
            >
              {donation.isAnonymous ? 'Anonymous' : donation.donorName}
            </Text>
            <Text style={styles.timeText}>{timeAgo(donation.createdAt)}</Text>
          </View>
        </View>
        <Text style={styles.amount}>${donation.amount}</Text>
      </View>
      {donation.message && (
        <Text
          style={[
            styles.message,
            { color: isDark ? COLORS.text.secondary : COLORS.text.muted },
          ]}
        >
          {donation.message}
        </Text>
      )}
      <View style={styles.cardActions}>
        <Pressable style={styles.actionButton}>
          <Ionicons name="heart-outline" size={18} color={COLORS.primary[500]} />
          <Text style={styles.actionText}>Thank</Text>
        </Pressable>
        <Pressable style={styles.actionButton}>
          <Ionicons name="people-outline" size={18} color={COLORS.accent[500]} />
          <Text style={[styles.actionText, { color: COLORS.accent[500] }]}>
            Ask to Match
          </Text>
        </Pressable>
      </View>
    </Animated.View>
  );
}

export default function MoneyScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const donations = useDonationStore((s) => s.donations);
  const totalRaised = useDonationStore((s) => s.totalRaised);
  const isLoading = useDonationStore((s) => s.isLoading);
  const fetchDonations = useDonationStore((s) => s.fetchDonations);
  const [newDonationIds, setNewDonationIds] = useState<Set<string>>(new Set());
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchDonations();
  }, [fetchDonations]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchDonations();
    setRefreshing(false);
  }, [fetchDonations]);

  // Track new donations for animation
  const prevDonations = useRef<string[]>([]);
  useEffect(() => {
    const currentIds = donations.map((d) => d.id);
    const newIds = currentIds.filter((id) => !prevDonations.current.includes(id));
    if (newIds.length > 0) {
      setNewDonationIds(new Set(newIds));
      setTimeout(() => setNewDonationIds(new Set()), 2000);
    }
    prevDonations.current = currentIds;
  }, [donations]);

  const formatTotal = (amount: number) => {
    return amount.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    });
  };

  const bgColor = isDark ? COLORS.surface.dark : COLORS.surface.light;

  if (isLoading && donations.length === 0) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]} edges={['top']}>
        <HeroSkeleton />
        <ListSkeleton count={4} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]} edges={['top']}>
      {/* Hero Total */}
      <View style={styles.heroSection}>
        <Text style={styles.heroLabel}>Total Raised</Text>
        <Text style={styles.heroAmount}>{formatTotal(totalRaised)}</Text>
        <View style={styles.heroBadge}>
          <Ionicons name="trending-up" size={14} color={COLORS.success[400]} />
          <Text style={styles.heroBadgeText}>Live</Text>
        </View>
      </View>

      {/* Donation List */}
      <FlatList
        data={donations}
        renderItem={({ item }) => (
          <DonationCard
            donation={item}
            isNew={newDonationIds.has(item.id)}
          />
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary[500]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="wallet-outline" size={48} color={COLORS.text.muted} />
            <Text style={[styles.emptyText, { color: COLORS.text.muted }]}>
              No donations yet. Share your page to start receiving support!
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  heroSection: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  heroLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.muted,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  heroAmount: {
    fontSize: 56,
    fontWeight: '800',
    color: COLORS.success[400],
    marginVertical: SPACING.xs,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
    gap: 4,
  },
  heroBadgeText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.success[400],
    fontWeight: '600',
  },
  list: {
    paddingHorizontal: SPACING.md,
    paddingBottom: 120,
  },
  card: {
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  donorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  donorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  donorInitial: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.primary[600],
  },
  donorName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  timeText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text.muted,
    marginTop: 1,
  },
  amount: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '800',
    color: COLORS.success[500],
  },
  message: {
    fontSize: FONT_SIZES.sm,
    marginTop: SPACING.sm,
    lineHeight: 20,
  },
  cardActions: {
    flexDirection: 'row',
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(148,163,184,0.15)',
    gap: SPACING.md,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.primary[500],
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: SPACING.xxl,
    paddingHorizontal: SPACING.xl,
  },
  emptyText: {
    fontSize: FONT_SIZES.md,
    textAlign: 'center',
    marginTop: SPACING.md,
    lineHeight: 22,
  },
});
