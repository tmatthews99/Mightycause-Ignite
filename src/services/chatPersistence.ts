// ============================================================
// Chat Persistence — save/load messages from AsyncStorage
// ============================================================
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ChatMessage } from '../types';

const CHAT_STORAGE_KEY = '@mightycause_chat_messages';
const MAX_PERSISTED_MESSAGES = 100;

export async function saveMessages(messages: ChatMessage[]): Promise<void> {
  try {
    const toSave = messages.slice(-MAX_PERSISTED_MESSAGES);
    await AsyncStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(toSave));
  } catch (error) {
    console.warn('[ChatPersistence] Failed to save:', error);
  }
}

export async function loadMessages(): Promise<ChatMessage[]> {
  try {
    const raw = await AsyncStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return [];
    const messages: ChatMessage[] = JSON.parse(raw);
    return messages;
  } catch (error) {
    console.warn('[ChatPersistence] Failed to load:', error);
    return [];
  }
}

export async function clearPersistedMessages(): Promise<void> {
  try {
    await AsyncStorage.removeItem(CHAT_STORAGE_KEY);
  } catch (error) {
    console.warn('[ChatPersistence] Failed to clear:', error);
  }
}
