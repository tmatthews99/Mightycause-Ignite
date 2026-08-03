// ============================================================
// Screen 1 — Home / AI Co-Founder Chat
// ============================================================
import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  View,
  FlatList,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  StyleSheet,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useChatStore } from '../stores/chatStore';
import { useDonationStore } from '../stores/donationStore';
import { useTextToSpeech } from '../hooks/useTextToSpeech';
import ImpactCounter from '../components/ImpactCounter';
import ChatBubble from '../components/ChatBubble';
import TypingIndicator from '../components/TypingIndicator';
import type { ChatMessage } from '../types';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES } from '../constants/theme';

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const flatListRef = useRef<FlatList>(null);
  const [inputText, setInputText] = useState('');

  const messages = useChatStore((s) => s.messages);
  const isLoading = useChatStore((s) => s.isLoading);
  const sendMessage = useChatStore((s) => s.sendMessage);
  const fetchDonations = useDonationStore((s) => s.fetchDonations);

  const { speak, stop, isSpeaking } = useTextToSpeech();

  // Fetch initial donation stats
  useEffect(() => {
    fetchDonations();
  }, [fetchDonations]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages.length, isLoading]);

  const handleSend = useCallback(async () => {
    const text = inputText.trim();
    if (!text) return;
    setInputText('');
    Keyboard.dismiss();
    await sendMessage(text);
  }, [inputText, sendMessage]);

  const handleSpeak = useCallback((text: string) => {
    if (isSpeaking) {
      stop();
    } else {
      speak(text);
    }
  }, [isSpeaking, speak, stop]);

  const renderMessage = useCallback(({ item }: { item: ChatMessage }) => (
    <ChatBubble message={item} onSpeakPress={handleSpeak} />
  ), [handleSpeak]);

  const bgColor = isDark ? COLORS.surface.dark : COLORS.surface.light;
  const inputBg = isDark ? COLORS.surface.card : COLORS.white;
  const inputBorder = isDark ? 'rgba(148,163,184,0.2)' : 'rgba(15,23,42,0.1)';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]} edges={['top']}>
      {/* Impact Counter */}
      <ImpactCounter />

      {/* Chat Messages */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={90}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messageList}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={isLoading ? <TypingIndicator /> : null}
          keyboardDismissMode="interactive"
          onScrollBeginDrag={Keyboard.dismiss}
        />

        {/* Text Input Bar */}
        <View
          style={[
            styles.inputBar,
            {
              backgroundColor: bgColor,
              borderTopColor: inputBorder,
            },
          ]}
        >
          <View
            style={[
              styles.inputContainer,
              {
                backgroundColor: inputBg,
                borderColor: inputBorder,
              },
            ]}
          >
            <TextInput
              style={[
                styles.textInput,
                { color: isDark ? COLORS.text.primary : COLORS.text.dark },
              ]}
              placeholder="Type a message..."
              placeholderTextColor={COLORS.text.muted}
              value={inputText}
              onChangeText={setInputText}
              onSubmitEditing={handleSend}
              returnKeyType="send"
              multiline
              maxLength={1000}
            />
            <Pressable
              onPress={handleSend}
              style={[
                styles.sendButton,
                {
                  backgroundColor: inputText.trim()
                    ? COLORS.primary[600]
                    : isDark
                    ? COLORS.surface.card
                    : COLORS.primary[100],
                },
              ]}
              disabled={!inputText.trim()}
            >
              <Ionicons
                name="arrow-up"
                size={20}
                color={
                  inputText.trim() ? COLORS.white : COLORS.text.muted
                }
              />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  messageList: {
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
  },
  inputBar: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    paddingLeft: SPACING.md,
    paddingRight: SPACING.xs,
    paddingVertical: SPACING.xs,
    minHeight: 44,
  },
  textInput: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    maxHeight: 100,
    paddingVertical: Platform.OS === 'ios' ? SPACING.sm : SPACING.xs,
  },
  sendButton: {
    width: 32,
    height: 32,
    borderRadius: BORDER_RADIUS.full,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: SPACING.sm,
  },
});
