// ============================================================
// Screen 5 — Grow (Daily AI Suggestion Cards)
// ============================================================
import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  useColorScheme,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { GrowSuggestion } from '../types';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';

// ── Mock Suggestions ────────────────────────────────────────
const MOCK_SUGGESTIONS: GrowSuggestion[] = [
  {
    id: '1',
    title: 'Post at 7pm for 4x shares',
    description:
      'Your audience is most active between 7-9pm. I can create a compelling post about your latest milestone. Want me to draft it?',
    action: 'Create Post',
    category: 'social',
    estimatedImpact: '4x more shares',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Send thank-you emails',
    description:
      "You have 3 new donors who haven't been thanked yet. A personalized email can increase repeat donations by 40%.",
    action: 'Draft Emails',
    category: 'email',
    estimatedImpact: '40% repeat rate',
    createdAt: new Date(Date.now() - 86_400_000).toISOString(),
  },
  {
    id: '3',
    title: 'Share a behind-the-scenes video',
    description:
      'Videos showing your work get 3x engagement. Record a quick 30-second clip showing impact in action.',
    action: 'Record Video',
    category: 'content',
    estimatedImpact: '3x engagement',
    createdAt: new Date(Date.now() - 172_800_000).toISOString(),
  },
  {
    id: '4',
    title: 'Host a virtual coffee chat',
    description:
      'Invite your top 5 supporters to a casual Zoom call. Personal connections increase average donation by 60%.',
    action: 'Schedule Event',
    category: 'event',
    estimatedImpact: '60% avg increase',
    createdAt: new Date(Date.now() - 259_200_000).toISOString(),
  },
];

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
      {/* Category badge */}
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

      {/* Content */}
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

      {/* Actions */}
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
  const [suggestions, setSuggestions] = useState(MOCK_SUGGESTIONS);
  const [acceptedCount, setAcceptedCount] = useState(0);

  const handleAccept = (id: string) => {
    setAcceptedCount((c) => c + 1);
    setSuggestions((prev) => prev.filter((s) => s.id !== id));
  };

  const handleDismiss = (id: string) => {
    setSuggestions((prev) => prev.filter((s) => s.id !== id));
  };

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

      {suggestions.length > 0 ? (
        <Animated.FlatList
          data={suggestions}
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
