// ============================================================
// Chat Store (Zustand) — AI Co-Founder conversation state
// ============================================================
import { create } from 'zustand';
import { randomUUID } from 'expo-crypto';
import { sendChatMessage, getWelcomeMessage } from '../services/chat';
import { saveMessages, loadMessages, clearPersistedMessages } from '../services/chatPersistence';
import type { ChatMessage, ChatState } from '../types';

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [getWelcomeMessage()],
  isLoading: false,
  isRecording: false,

  sendMessage: async (content: string, isVoice = false) => {
    const userMessage: ChatMessage = {
      id: randomUUID(),
      role: 'user',
      content,
      timestamp: Date.now(),
      isVoice,
    };

    set((state) => ({
      messages: [...state.messages, userMessage],
      isLoading: true,
    }));

    try {
      const aiResponse = await sendChatMessage(content, get().messages);

      set((state) => {
        const updated = [...state.messages, aiResponse];
        saveMessages(updated);
        return { messages: updated, isLoading: false };
      });
    } catch {
      const errorMessage: ChatMessage = {
        id: randomUUID(),
        role: 'system',
        content: "I'm having trouble connecting right now. Please try again!",
        timestamp: Date.now(),
      };

      set((state) => ({
        messages: [...state.messages, errorMessage],
        isLoading: false,
      }));
    }
  },

  setRecording: (recording: boolean) => {
    set({ isRecording: recording });
  },

  clearMessages: () => {
    clearPersistedMessages();
    set({ messages: [getWelcomeMessage()] });
  },
}));

// Hydrate from AsyncStorage on app start
loadMessages().then((persisted) => {
  if (persisted.length > 0) {
    useChatStore.setState({ messages: persisted });
  }
});
