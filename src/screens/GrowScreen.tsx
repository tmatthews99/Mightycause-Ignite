// ============================================================
// Screen 5 — Grow (Daily AI Suggestion Cards)
// ============================================================
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  useColorScheme,
  RefreshControl,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import {
  useGrowSuggestionsQuery,
  useAcceptSuggestion,
  useDismissSuggestion,
} from '../hooks/useGrowSuggestions';
import { ListSkeleton } from '../components/SkeletonLoader';
import type { GrowSuggestion } from '../types';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';

const CATEGORY_CONFIG = {
  social: { icon: 'share-social' as const, color: COLORS.primary[500], bgColor: 'rgba(59,130,246,0.08)' },
  email: { icon: 'mail' as const, color: COLORS.success[500], bgColor: 'rgba(34,197,94,0.08)' },
  content: { icon: 'videocam' as const, color: COLORS.accent[500], bgColor: 'rgba(139,92,246,0.08)' },
  event: { icon: 'calendar' as const, color: '#f59e0b', bgColor: 'rgba(245,158,11,0.08)' },
};

function SuggestionCard({
  suggestion,
  onAccept,
  onDismiss,
}: {
  suggestion: GrowSuggestion;
  onAccept: (id: string) => void;
  onDismiss: (id: string) => void;
}) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const config = CATEGORY_CONFIG[suggestion.category];

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: isDark ? COLORS.surface.card : COLORS.white },
      ]}
    >
      <View style={styles.cardTop}>
        <View
          style={[
            styles.categoryBadge,
            { backgroundColor: config.bgColor },
          ]}
        >
          <Ionicons name={config.icon} size={14} color={config.color} />
          <Text style={[styles.categoryText, { color: config.color }]}>
            {suggestion.category.charAt(0).toUpperCase() +
              suggestion.category.slice(1)}
          </Text>
        </View>
        <View style={styles.impactBadge}>
          <Ionicons
            name="trending-up"
            size={12}
            color={COLORS.success[400]}
          />
          <Text style={styles.impactText}>
            {suggestion.estimatedImpact}
          </Text>
        </View>
      </View>

      <Text
        style={[
          styles.cardTitle,
          { color: isDark ? COLORS.text.primary : COLORS.text.dark },
        ]}
      >
        {suggestion.title}
      </Text>
      <Text
        style={[
          styles.cardDescription,
          { color: isDark ? COLORS.text.secondary : COLORS.text.muted },
        ]}
      >
        {suggestion.description}
      </Text>

      <View style={styles.cardActions}>
        <Pressable
          style={[styles.acceptButton, { backgroundColor: config.color }]}
          onPress={() => onAccept(suggestion.id)}
        >
          <Ionicons name="checkmark" size={18} color={COLORS.white} />
          <Text style={styles.acceptText}>{suggestion.action}</Text>
        </Pressable>
        <Pressable
          style={[
            styles.dismissButton,
            {
              borderColor: isDark
                ? 'rgba(148,163,184,0.2)'
                : 'rgba(15,23,42,0.1)',
            },
          ]}
          onPress={() => onDismiss(suggestion.id)}
        >
          <Ionicons name="close" size={18} color={COLORS.text.muted} />
          <Text style={styles.dismissText}>Skip</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function GrowScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const bgColor = isDark ? COLORS.surface.dark : COLORS.surface.light;
  const [acceptedCount, setAcceptedCount] = useState(0);

  const { data: suggestions, isLoading, refetch, isRefetching } = useGrowSuggestionsQuery();
  const acceptMutation = useAcceptSuggestion();
  const dismissMutation = useDismissSuggestion();

  const handleAccept = useCallback((id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setAcceptedCount((c) => c + 1);
    acceptMutation.mutate(id);
  }, [acceptMutation]);

  const handleDismiss = useCallback((id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    dismissMutation.mutate(id);
  }, [dismissMutation]);

  const onRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  const items = suggestions ?? [];

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: bgColor }]}
      edges={['top']}
    >
      <Text
        style={[
          styles.header,
          { color: isDark ? COLORS.text.primary : COLORS.text.dark },
        ]}
      >
        Grow
      </Text>
      <Text
        style={[
          styles.subheader,
          { color: isDark ? COLORS.text.secondary : COLORS.text.muted },
        ]}
      >
        Daily AI suggestions to boost your impact
      </Text>

      {acceptedCount > 0 && (
        <View style={styles.streakBanner}>
          <Ionicons name="flame" size={20} color="#f59e0b" />
          <Text style={styles.streakText}>
            {acceptedCount} action{acceptedCount > 1 ? 's' : ''} taken today!
          </Text>
        </View>
      )}

      {isLoading && !suggestions ? (
        <ListSkeleton count={3} />
      ) : items.length > 0 ? (
        <FlatList
          data={items}
          renderItem={({ item }) => (
            <SuggestionCard
              suggestion={item}
              onAccept={handleAccept}
              onDismiss={handleDismiss}
            />
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={onRefresh}
              tintColor={COLORS.primary[500]}
            />
          }
        />
      ) : (
        <View style={styles.emptyState}>
          <Ionicons
            name="checkmark-circle"
            size={64}
            color={COLORS.success[400]}
          />
          <Text
            style={[
              styles.emptyTitle,
              { color: isDark ? COLORS.text.primary : COLORS.text.dark },
            ]}
          >
            All caught up!
          </Text>
          <Text
            style={[
              styles.emptyDescription,
              { color: isDark ? COLORS.text.secondary : COLORS.text.muted },
            ]}
          >
            Check back tomorrow for new growth suggestions from your AI
            co-founder.
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '800',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },
  subheader: {
    fontSize: FONT_SIZES.sm,
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    marginTop: SPACING.xs,
  },
  streakBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    marginHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.md,
    gap: 6,
  },
  streakText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: '#f59e0b',
  },
  list: {
    paddingHorizontal: SPACING.md,
    paddingBottom: 120,
  },
  card: {
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.full,
    gap: 4,
  },
  categoryText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  impactBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  impactText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.success[400],
  },
  cardTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    marginBottom: SPACING.xs,
  },
  cardDescription: {
    fontSize: FONT_SIZES.md,
    lineHeight: 22,
    marginBottom: SPACING.md,
  },
  cardActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  acceptButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm + 2,
    borderRadius: BORDER_RADIUS.md,
    gap: 6,
  },
  acceptText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
  },
  dismissButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm + 2,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    gap: 4,
  },
  dismissText: {
    color: COLORS.text.muted,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  emptyTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    marginTop: SPACING.md,
  },
  emptyDescription: {
    fontSize: FONT_SIZES.md,
    textAlign: 'center',
    marginTop: SPACING.sm,
    lineHeight: 22,
  },
});
