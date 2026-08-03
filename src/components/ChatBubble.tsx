// ============================================================
// Chat Bubble Component
// ============================================================
import React from 'react';
import { View, Text, StyleSheet, Pressable, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ChatMessage } from '../types';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';

interface ChatBubbleProps {
  message: ChatMessage;
  onSpeakPress?: (text: string) => void;
}

export default function ChatBubble({ message, onSpeakPress }: ChatBubbleProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (isSystem) {
    return (
      <View style={styles.systemContainer}>
        <Text style={styles.systemText}>{message.content}</Text>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        isUser ? styles.userContainer : styles.aiContainer,
      ]}
    >
      {/* AI avatar */}
      {!isUser && (
        <View style={styles.avatar}>
          <Ionicons name="sparkles" size={16} color={COLORS.accent[400]} />
        </View>
      )}

      <View
        style={[
          styles.bubble,
          isUser
            ? [styles.userBubble]
            : [
                styles.aiBubble,
                {
                  backgroundColor: isDark
                    ? COLORS.surface.card
                    : COLORS.primary[50],
                },
              ],
        ]}
      >
        <Text
          style={[
            styles.messageText,
            isUser
              ? styles.userText
              : {
                  color: isDark ? COLORS.text.primary : COLORS.text.dark,
                },
          ]}
        >
          {message.content}
        </Text>

        <View style={styles.metaRow}>
          {message.isVoice && (
            <Ionicons
              name="mic"
              size={12}
              color={isUser ? 'rgba(255,255,255,0.6)' : COLORS.text.muted}
              style={styles.micIcon}
            />
          )}
          <Text
            style={[
              styles.timeText,
              {
                color: isUser ? 'rgba(255,255,255,0.6)' : COLORS.text.muted,
              },
            ]}
          >
            {formatTime(message.timestamp)}
          </Text>

          {/* TTS button for AI messages */}
          {!isUser && onSpeakPress && (
            <Pressable
              onPress={() => onSpeakPress(message.content)}
              style={styles.speakButton}
              hitSlop={8}
            >
              <Ionicons
                name="volume-medium-outline"
                size={14}
                color={COLORS.text.muted}
              />
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
  },
  userContainer: {
    justifyContent: 'flex-end',
  },
  aiContainer: {
    justifyContent: 'flex-start',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(139, 92, 246, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
    marginTop: 4,
  },
  bubble: {
    maxWidth: '78%',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    borderRadius: BORDER_RADIUS.lg,
  },
  userBubble: {
    backgroundColor: COLORS.primary[600],
    borderBottomRightRadius: 4,
    alignSelf: 'flex-end',
  },
  aiBubble: {
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: FONT_SIZES.md,
    lineHeight: 22,
  },
  userText: {
    color: COLORS.white,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  micIcon: {
    marginRight: 4,
  },
  timeText: {
    fontSize: FONT_SIZES.xs,
  },
  speakButton: {
    marginLeft: SPACING.sm,
    padding: 2,
  },
  systemContainer: {
    alignItems: 'center',
    marginVertical: SPACING.sm,
    paddingHorizontal: SPACING.xl,
  },
  systemText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.muted,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
