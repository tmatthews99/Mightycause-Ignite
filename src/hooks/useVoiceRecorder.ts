// ============================================================
// Voice Recorder Hook — hold-to-record with expo-av
// ============================================================
import { useState, useRef, useCallback } from 'react';
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';
import { transcribeAudio } from '../services/chat';
import { APP_CONFIG } from '../constants/config';

interface UseVoiceRecorderReturn {
  isRecording: boolean;
  recordingDuration: number;
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<string | null>;
  cancelRecording: () => Promise<void>;
}

export function useVoiceRecorder(): UseVoiceRecorderReturn {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const recordingRef = useRef<Audio.Recording | null>(null);
  const durationInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const maxDurationTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Use a ref to avoid stale closures when stopRecording is called
  // from the auto-stop setTimeout inside startRecording.
  const stopRecordingRef = useRef<() => Promise<string | null>>(async () => null);

  const cleanupTimers = useCallback(() => {
    if (durationInterval.current) {
      clearInterval(durationInterval.current);
      durationInterval.current = null;
    }
    if (maxDurationTimeout.current) {
      clearTimeout(maxDurationTimeout.current);
      maxDurationTimeout.current = null;
    }
  }, []);

  const stopRecording = useCallback(async (): Promise<string | null> => {
    cleanupTimers();

    if (!recordingRef.current) {
      setIsRecording(false);
      return null;
    }

    try {
      await recordingRef.current.stopAndUnloadAsync();
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false });

      const uri = recordingRef.current.getURI();
      recordingRef.current = null;
      setIsRecording(false);
      setRecordingDuration(0);

      // Haptic feedback
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      if (!uri) return null;

      // Transcribe the audio
      const transcript = await transcribeAudio(uri);
      return transcript;
    } catch (error) {
      console.error('Failed to stop recording:', error);
      recordingRef.current = null;
      setIsRecording(false);
      setRecordingDuration(0);
      return null;
    }
  }, [cleanupTimers]);

  // Keep the ref in sync so the setTimeout always calls the latest version
  stopRecordingRef.current = stopRecording;

  const startRecording = useCallback(async () => {
    try {
      // Request permissions
      const permission = await Audio.requestPermissionsAsync();
      if (!permission.granted) {
        console.warn('Microphone permission not granted');
        return;
      }

      // Configure audio mode
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      // Start recording
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      recordingRef.current = recording;
      setIsRecording(true);
      setRecordingDuration(0);

      // Haptic feedback
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      // Track duration
      const startTime = Date.now();
      durationInterval.current = setInterval(() => {
        setRecordingDuration(Date.now() - startTime);
      }, 100);

      // Auto-stop at max duration — use ref to avoid stale closure
      maxDurationTimeout.current = setTimeout(() => {
        stopRecordingRef.current();
      }, APP_CONFIG.MAX_RECORDING_DURATION);
    } catch (error) {
      console.error('Failed to start recording:', error);
      setIsRecording(false);
    }
  }, []);

  const cancelRecording = useCallback(async () => {
    cleanupTimers();

    if (recordingRef.current) {
      try {
        await recordingRef.current.stopAndUnloadAsync();
      } catch {
        // ignore — recording may already be stopped
      }
      recordingRef.current = null;
    }

    setIsRecording(false);
    setRecordingDuration(0);
  }, [cleanupTimers]);

  return {
    isRecording,
    recordingDuration,
    startRecording,
    stopRecording,
    cancelRecording,
  };
}
