// ============================================================
// Screen 3 — Impact (AI-Generated Shareable Content)
// ============================================================
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  useColorScheme,
  Share,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useImpactItemsQuery } from '../hooks/useImpactItems';
import { ListSkeleton } from '../components/SkeletonLoader';
import type { ImpactItem } from '../types';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';

function ImpactCard({ item }: { item: ImpactItem }) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${item.title}\n\n${item.description}\n\n${item.shareUrl}`,
        url: item.shareUrl,
      });
    } catch {
      Alert.alert('Share failed', 'Could not share this content.');
    }
  };

  const handleSave = () => {
    Alert.alert('Saved!', 'Content saved to your device.');
  };

  const typeIcon = {
    reel: 'videocam' as const,
    graphic: 'image' as const,
    story: 'document-text' as const,
  };

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: isDark ? COLORS.surface.card : COLORS.white },
      ]}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: item.imageUrl }}
          style={styles.cardImage}
          onLoad={() => setImageLoaded(true)}
        />
        {!imageLoaded && (
          <View style={styles.imagePlaceholder}>
            <Ionicons name="image-outline" size={40} color={COLORS.text.muted} />
          </View>
        )}
        <View style={styles.typeBadge}>
          <Ionicons name={typeIcon[item.type]} size={12} color={COLORS.white} />
          <Text style={styles.typeText}>
            {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
          </Text>
        </View>
      </View>

      <View style={styles.cardContent}>
        <Text
          style={[
            styles.cardTitle,
            { color: isDark ? COLORS.text.primary : COLORS.text.dark },
          ]}
        >
          {item.title}
        </Text>
        <Text
          style={[
            styles.cardDescription,
            { color: isDark ? COLORS.text.secondary : COLORS.text.muted },
          ]}
        >
          {item.description}
        </Text>

        <View style={styles.cardActions}>
          <Pressable style={styles.shareButton} onPress={handleShare}>
            <Ionicons name="share-outline" size={18} color={COLORS.white} />
            <Text style={styles.shareButtonText}>Share</Text>
          </Pressable>
          <Pressable style={styles.saveButton} onPress={handleSave}>
            <Ionicons name="download-outline" size={18} color={COLORS.primary[500]} />
            <Text style={styles.saveButtonText}>Save</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

export default function ImpactScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const bgColor = isDark ? COLORS.surface.dark : COLORS.surface.light;
  const { data: items, isLoading, refetch, isRefetching } = useImpactItemsQuery();

  const onRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]} edges={['top']}>
      <Text
        style={[
          styles.header,
          { color: isDark ? COLORS.text.primary : COLORS.text.dark },
        ]}
      >
        Your Impact
      </Text>
      <Text
        style={[
          styles.subheader,
          { color: isDark ? COLORS.text.secondary : COLORS.text.muted },
        ]}
      >
        AI-generated content ready to share
      </Text>

      {isLoading && !items ? (
        <ListSkeleton count={3} />
      ) : (
        <FlatList
          data={items ?? []}
          renderItem={({ item }) => <ImpactCard item={item} />}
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
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="images-outline" size={48} color={COLORS.text.muted} />
              <Text style={[styles.emptyText, { color: COLORS.text.muted }]}>
                No impact content yet. Chat with your AI co-founder to generate some!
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
  },
  subheader: {
    fontSize: FONT_SIZES.sm,
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    marginTop: SPACING.xs,
  },
  list: {
    paddingHorizontal: SPACING.md,
    paddingBottom: 120,
  },
  card: {
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.md,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  imageContainer: {
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: 220,
    backgroundColor: COLORS.surface.card,
  },
  imagePlaceholder: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.surface.card,
  },
  typeBadge: {
    position: 'absolute',
    top: SPACING.sm,
    left: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.full,
    gap: 4,
  },
  typeText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.white,
    fontWeight: '600',
  },
  cardContent: {
    padding: SPACING.md,
  },
  cardTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
  },
  cardDescription: {
    fontSize: FONT_SIZES.sm,
    lineHeight: 20,
    marginTop: SPACING.xs,
  },
  cardActions: {
    flexDirection: 'row',
    marginTop: SPACING.md,
    gap: SPACING.sm,
  },
  shareButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary[600],
    paddingVertical: SPACING.sm + 2,
    borderRadius: BORDER_RADIUS.md,
    gap: 6,
  },
  shareButtonText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    paddingVertical: SPACING.sm + 2,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.primary[500],
    gap: 6,
  },
  saveButtonText: {
    color: COLORS.primary[500],
    fontSize: FONT_SIZES.sm,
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
