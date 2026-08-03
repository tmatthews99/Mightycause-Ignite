// ============================================================
// Welcome Screen — shown on first launch only
// ============================================================
import React from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  useColorScheme,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';

interface WelcomeScreenProps {
  onGetStarted: () => void;
}

export default function WelcomeScreen({ onGetStarted }: WelcomeScreenProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const bgColor = isDark ? COLORS.surface.dark : COLORS.surface.light;
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  return (
    <Animated.View style={[styles.container, { backgroundColor: bgColor, opacity: fadeAnim }]}>
      <View style={styles.iconContainer}>
        <Ionicons name="sparkles" size={64} color={COLORS.accent[400]} />
      </View>

      <Text
        style={[
          styles.title,
          { color: isDark ? COLORS.text.primary : COLORS.text.dark },
        ]}
      >
        Welcome to{'\n'}Mightycause Ignite
      </Text>

      <Text
        style={[
          styles.subtitle,
          { color: isDark ? COLORS.text.secondary : COLORS.text.muted },
        ]}
      >
        Your AI co-founder is ready to help you{'\n'}
        launch and grow your micro-nonprofit.
      </Text>

      <View style={styles.featureList}>
        {[
          { icon: 'mic-outline' as const, text: 'Voice-first — just hold and talk' },
          { icon: 'sparkles-outline' as const, text: 'AI creates your org, pages, and content' },
          { icon: 'cash-outline' as const, text: 'Accept donations from day one' },
          { icon: 'trending-up-outline' as const, text: 'Daily growth tips powered by AI' },
        ].map((item, i) => (
          <View key={i} style={styles.featureRow}>
            <Ionicons name={item.icon} size={20} color={COLORS.primary[500]} />
            <Text
              style={[
                styles.featureText,
                { color: isDark ? COLORS.text.secondary : COLORS.text.dark },
              ]}
            >
              {item.text}
            </Text>
          </View>
        ))}
      </View>

      <Pressable style={styles.button} onPress={onGetStarted}>
        <Text style={styles.buttonText}>Get Started</Text>
        <Ionicons name="arrow-forward" size={20} color={COLORS.white} />
      </Pressable>

      <Text style={styles.footerText}>
        By continuing, you agree to our Terms of Service
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 28,
    backgroundColor: 'rgba(139,92,246,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 40,
  },
  subtitle: {
    fontSize: FONT_SIZES.md,
    textAlign: 'center',
    marginTop: SPACING.sm,
    lineHeight: 24,
  },
  featureList: {
    marginTop: SPACING.xl,
    alignSelf: 'stretch',
    gap: SPACING.md,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingHorizontal: SPACING.md,
  },
  featureText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
    flex: 1,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary[600],
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: BORDER_RADIUS.lg,
    marginTop: SPACING.xl,
    alignSelf: 'stretch',
    gap: SPACING.sm,
    shadowColor: COLORS.primary[600],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
  },
  footerText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text.muted,
    marginTop: SPACING.md,
    textAlign: 'center',
  },
});
