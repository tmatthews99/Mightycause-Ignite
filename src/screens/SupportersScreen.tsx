// ============================================================
// Screen 4 — Supporters (Private Donor Feed)
// ============================================================
import React, { useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  useColorScheme,
  SectionList,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTopSupportersQuery, useSupporterPostsQuery } from '../hooks/useSupporters';
import { ListSkeleton } from '../components/SkeletonLoader';
import type { Supporter, SupporterPost } from '../types';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';

const TIER_COLORS = {
  bronze: '#CD7F32',
  silver: '#C0C0C0',
  gold: '#FFD700',
  platinum: '#E5E4E2',
};

const TIER_ICONS = {
  bronze: 'medal-outline' as const,
  silver: 'medal-outline' as const,
  gold: 'trophy-outline' as const,
  platinum: 'diamond-outline' as const,
};

function TopSupporterCard({ supporter }: { supporter: Supporter }) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <View
      style={[
        styles.supporterCard,
        { backgroundColor: isDark ? COLORS.surface.card : COLORS.white },
      ]}
    >
      <View
        style={[
          styles.supporterAvatar,
          { borderColor: TIER_COLORS[supporter.tier] },
        ]}
      >
        <Text style={styles.supporterInitial}>
          {supporter.name.charAt(0)}
        </Text>
      </View>
      <Text
        style={[
          styles.supporterName,
          { color: isDark ? COLORS.text.primary : COLORS.text.dark },
        ]}
        numberOfLines={1}
      >
        {supporter.name}
      </Text>
      <View style={styles.tierBadge}>
        <Ionicons
          name={TIER_ICONS[supporter.tier]}
          size={12}
          color={TIER_COLORS[supporter.tier]}
        />
        <Text
          style={[styles.tierText, { color: TIER_COLORS[supporter.tier] }]}
        >
          {supporter.tier.charAt(0).toUpperCase() + supporter.tier.slice(1)}
        </Text>
      </View>
      <Text style={styles.supporterAmount}>
        ${supporter.totalDonated}
      </Text>
    </View>
  );
}

function PostCard({ post }: { post: SupporterPost }) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const timeAgo = (dateString: string) => {
    const diff = Date.now() - new Date(dateString).getTime();
    const hours = Math.floor(diff / 3_600_000);
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <View
      style={[
        styles.postCard,
        { backgroundColor: isDark ? COLORS.surface.card : COLORS.white },
      ]}
    >
      <View style={styles.postHeader}>
        <View style={styles.postAvatar}>
          <Text style={styles.postAvatarText}>
            {post.supporterName.charAt(0)}
          </Text>
        </View>
        <View style={styles.postMeta}>
          <Text
            style={[
              styles.postAuthor,
              { color: isDark ? COLORS.text.primary : COLORS.text.dark },
            ]}
          >
            {post.supporterName}
          </Text>
          <Text style={styles.postTime}>{timeAgo(post.createdAt)}</Text>
        </View>
      </View>
      <Text
        style={[
          styles.postContent,
          { color: isDark ? COLORS.text.secondary : COLORS.text.dark },
        ]}
      >
        {post.content}
      </Text>
      <View style={styles.postFooter}>
        <View style={styles.reactionButton}>
          <Ionicons name="heart" size={16} color="#ef4444" />
          <Text style={styles.reactionCount}>{post.reactions}</Text>
        </View>
      </View>
    </View>
  );
}

export default function SupportersScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const bgColor = isDark ? COLORS.surface.dark : COLORS.surface.light;

  const {
    data: topSupporters,
    isLoading: loadingSupporters,
    refetch: refetchSupporters,
    isRefetching: isRefetchingSupporters,
  } = useTopSupportersQuery();

  const {
    data: posts,
    isLoading: loadingPosts,
    refetch: refetchPosts,
    isRefetching: isRefetchingPosts,
  } = useSupporterPostsQuery();

  const isLoading = loadingSupporters || loadingPosts;
  const isRefetching = isRefetchingSupporters || isRefetchingPosts;

  const onRefresh = useCallback(() => {
    refetchSupporters();
    refetchPosts();
  }, [refetchSupporters, refetchPosts]);

  const sections = [
    {
      title: 'Top Supporters',
      data: ['top_supporters'] as string[],
    },
    {
      title: 'Community Feed',
      data: (posts ?? []).map((p) => p.id),
    },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]} edges={['top']}>
      <Text
        style={[
          styles.header,
          { color: isDark ? COLORS.text.primary : COLORS.text.dark },
        ]}
      >
        Supporters
      </Text>

      {isLoading && !topSupporters && !posts ? (
        <ListSkeleton count={4} />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item}
          renderSectionHeader={({ section }) => (
            <Text
              style={[
                styles.sectionTitle,
                { color: isDark ? COLORS.text.secondary : COLORS.text.muted },
              ]}
            >
              {section.title}
            </Text>
          )}
          renderItem={({ item, section }) => {
            if (section.title === 'Top Supporters') {
              return (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.topSupportersList}
                >
                  {(topSupporters ?? []).map((supporter) => (
                    <TopSupporterCard key={supporter.id} supporter={supporter} />
                  ))}
                </ScrollView>
              );
            }
            const post = (posts ?? []).find((p) => p.id === item);
            return post ? <PostCard post={post} /> : null;
          }}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          stickySectionHeadersEnabled={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={onRefresh}
              tintColor={COLORS.primary[500]}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="people-outline" size={48} color={COLORS.text.muted} />
              <Text style={[styles.emptyText, { color: COLORS.text.muted }]}>
                No supporters yet. Share your cause to find your first donors!
              </Text>
            </View>
          }
        />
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
    paddingBottom: SPACING.sm,
  },
  list: {
    paddingBottom: 120,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  topSupportersList: {
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
  },
  supporterCard: {
    width: 130,
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  supporterAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primary[100],
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  supporterInitial: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.primary[600],
  },
  supporterName: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    textAlign: 'center',
  },
  tierBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: 4,
  },
  tierText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  supporterAmount: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: COLORS.success[500],
    marginTop: SPACING.xs,
  },
  postCard: {
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  postAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.accent[400],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  postAvatarText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.white,
  },
  postMeta: {
    flex: 1,
  },
  postAuthor: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  postTime: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text.muted,
    marginTop: 1,
  },
  postContent: {
    fontSize: FONT_SIZES.md,
    lineHeight: 22,
  },
  postFooter: {
    flexDirection: 'row',
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(148,163,184,0.15)',
  },
  reactionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  reactionCount: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.muted,
    fontWeight: '600',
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
