// ============================================================
// Floating Hold-to-Talk Mic — visible on ALL screens
// ============================================================
import React, { useCallback } from 'react';
import {
  View,
  Pressable,
  Text,
  StyleSheet,
  Animated,
  useColorScheme,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';
import { useChatStore } from '../stores/chatStore';
import { COLORS, BORDER_RADIUS, SPACING } from '../constants/theme';

export default function FloatingMic() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { isRecording, recordingDuration, startRecording, stopRecording, cancelRecording } =
    useVoiceRecorder();
  const sendMessage = useChatStore((s) => s.sendMessage);
  const pulseAnim = React.useRef(new Animated.Value(1)).current;

  // Pulse animation while recording
  React.useEffect(() => {
    if (isRecording) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.25,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isRecording, pulseAnim]);

  const handlePressIn = useCallback(async () => {
    await startRecording();
  }, [startRecording]);

  const handlePressOut = useCallback(async () => {
    const transcript = await stopRecording();
    if (transcript && transcript.trim().length > 0) {
      await sendMessage(transcript, true);
    }
  }, [stopRecording, sendMessage]);

  const formatDuration = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    return `${seconds}s`;
  };

  return (
    <View style={styles.container} pointerEvents="box-none">
      {/* Recording indicator */}
      {isRecording && (
        <View
          style={[
            styles.recordingBadge,
            { backgroundColor: isDark ? COLORS.surface.card : COLORS.white },
          ]}
        >
          <View style={styles.recordingDot} />
          <Text
            style={[
              styles.recordingText,
              { color: isDark ? COLORS.text.primary : COLORS.text.dark },
            ]}
          >
            Listening... {formatDuration(recordingDuration)}
          </Text>
          <Pressable onPress={cancelRecording} style={styles.cancelButton}>
            <Ionicons name="close-circle" size={20} color={COLORS.text.muted} />
          </Pressable>
        </View>
      )}

      {/* Mic button */}
      <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
        <Pressable
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={[
            styles.micButton,
            isRecording && styles.micButtonRecording,
          ]}
        >
          <Ionicons
            name={isRecording ? 'mic' : 'mic-outline'}
            size={28}
            color={COLORS.white}
          />
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 100,
    right: SPACING.lg,
    alignItems: 'center',
    zIndex: 1000,
  },
  micButton: {
    width: 64,
    height: 64,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.primary[600],
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.primary[600],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  micButtonRecording: {
    backgroundColor: '#ef4444',
    shadowColor: '#ef4444',
  },
  recordingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.xl,
    marginBottom: SPACING.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ef4444',
    marginRight: SPACING.sm,
  },
  recordingText: {
    fontSize: 14,
    fontWeight: '600',
    marginRight: SPACING.sm,
  },
  cancelButton: {
    padding: 2,
  },
});
