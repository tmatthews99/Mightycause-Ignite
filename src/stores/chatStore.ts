// ============================================================
// Chat Store (Zustand) — AI Co-Founder conversation state
// ============================================================
import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { sendChatMessage, getWelcomeMessage } from '../services/chat';
import type { ChatMessage, ChatState } from '../types';

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [getWelcomeMessage()],
  isLoading: false,
  isRecording: false,

  sendMessage: async (content: string, isVoice = false) => {
    const userMessage: ChatMessage = {
      id: uuidv4(),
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

      set((state) => ({
        messages: [...state.messages, aiResponse],
        isLoading: false,
      }));
    } catch {
      const errorMessage: ChatMessage = {
        id: uuidv4(),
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
    set({ messages: [getWelcomeMessage()] });
  },
}));
