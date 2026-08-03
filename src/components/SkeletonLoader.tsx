// ============================================================
// Skeleton Loader — shimmer placeholders for loading states
// ============================================================
import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, useColorScheme } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../constants/theme';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: object;
}

function SkeletonBox({
  width = '100%',
  height = 16,
  borderRadius = BORDER_RADIUS.sm,
  style,
}: SkeletonProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(shimmer, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [shimmer]);

  const opacity = shimmer.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <Animated.View
      style={[
        {
          width: width as number,
          height,
          borderRadius,
          backgroundColor: isDark ? COLORS.surface.card : '#e2e8f0',
          opacity,
        },
        style,
      ]}
    />
  );
}

export function CardSkeleton() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: isDark ? COLORS.surface.card : COLORS.white },
      ]}
    >
      <View style={styles.cardRow}>
        <SkeletonBox width={40} height={40} borderRadius={20} />
        <View style={styles.cardTextGroup}>
          <SkeletonBox width={120} height={14} />
          <SkeletonBox width={80} height={10} style={{ marginTop: 6 }} />
        </View>
        <SkeletonBox width={60} height={20} />
      </View>
      <SkeletonBox height={12} style={{ marginTop: SPACING.sm }} />
      <SkeletonBox width="60%" height={12} style={{ marginTop: 6 }} />
    </View>
  );
}

export function ChatSkeleton() {
  return (
    <View style={styles.chatContainer}>
      <View style={styles.chatRowAi}>
        <SkeletonBox width={32} height={32} borderRadius={16} />
        <SkeletonBox width="65%" height={60} borderRadius={BORDER_RADIUS.lg} style={{ marginLeft: 8 }} />
      </View>
      <View style={styles.chatRowUser}>
        <SkeletonBox width="55%" height={44} borderRadius={BORDER_RADIUS.lg} />
      </View>
      <View style={styles.chatRowAi}>
        <SkeletonBox width={32} height={32} borderRadius={16} />
        <SkeletonBox width="70%" height={80} borderRadius={BORDER_RADIUS.lg} style={{ marginLeft: 8 }} />
      </View>
    </View>
  );
}

export function ListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <View style={styles.listContainer}>
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </View>
  );
}

export function HeroSkeleton() {
  return (
    <View style={styles.heroContainer}>
      <SkeletonBox width={100} height={12} />
      <SkeletonBox width={180} height={48} style={{ marginTop: SPACING.sm }} />
      <SkeletonBox width={60} height={24} borderRadius={12} style={{ marginTop: SPACING.sm }} />
    </View>
  );
}

export { SkeletonBox };

const styles = StyleSheet.create({
  card: {
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.sm,
    marginHorizontal: SPACING.md,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  cardTextGroup: {
    flex: 1,
  },
  chatContainer: {
    padding: SPACING.md,
    gap: SPACING.md,
  },
  chatRowAi: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  chatRowUser: {
    alignItems: 'flex-end',
  },
  listContainer: {
    paddingTop: SPACING.sm,
  },
  heroContainer: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
});
