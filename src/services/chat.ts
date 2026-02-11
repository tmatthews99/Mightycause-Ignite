// ============================================================
// AI Chat Service — talks to Rails AI endpoint (mock-ready)
// ============================================================
import { AI_CONFIG, APP_CONFIG } from '../constants/config';
import apiClient from './api';
import type { ChatMessage } from '../types';
import { randomUUID } from 'expo-crypto';

// ── Mock Responses (used when Rails API unavailable) ────────
const MOCK_AI_RESPONSES: string[] = [
  "That's an amazing cause! Let me help you set up your nonprofit page. What would you like to name your organization?",
  "I love that passion! Here's what I suggest: Let's create a donation page first, then we'll build your impact story together.",
  "Great thinking! I've drafted a mission statement for you. Want to hear it, or should I set up your fundraising page?",
  "You're going to make a real difference! Let's start by identifying your top 3 supporters who might donate first.",
  "I've analyzed similar causes and here's what works: a clear goal, a compelling story, and social sharing. Let's build all three!",
  "Perfect! I'll generate some shareable graphics for your cause. In the meantime, want to record a quick voice message to your future donors?",
];

function getMockResponse(): string {
  return MOCK_AI_RESPONSES[Math.floor(Math.random() * MOCK_AI_RESPONSES.length)];
}

// ── Chat API ────────────────────────────────────────────────
export async function sendChatMessage(
  content: string,
  conversationHistory: ChatMessage[]
): Promise<ChatMessage> {
  try {
    const response = await apiClient.post<{ message: string }>(
      AI_CONFIG.CHAT_ENDPOINT,
      {
        message: content,
        history: conversationHistory.slice(-10).map((m) => ({
          role: m.role,
          content: m.content,
        })),
      }
    );

    return {
      id: randomUUID(),
      role: 'ai',
      content: response.data.message,
      timestamp: Date.now(),
    };
  } catch {
    // Fallback to mock when Rails API is unavailable
    await new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 1200));

    return {
      id: randomUUID(),
      role: 'ai',
      content: getMockResponse(),
      timestamp: Date.now(),
    };
  }
}

// ── Transcription API ───────────────────────────────────────
export async function transcribeAudio(audioUri: string): Promise<string> {
  try {
    const formData = new FormData();
    formData.append('audio', {
      uri: audioUri,
      name: 'recording.m4a',
      type: 'audio/m4a',
    } as unknown as Blob);

    const response = await apiClient.upload<{ transcript: string }>(
      AI_CONFIG.TRANSCRIBE_ENDPOINT,
      formData
    );

    return response.data.transcript;
  } catch {
    // Mock transcription fallback
    return "I want to help underprivileged kids access technology education in my community.";
  }
}

// ── Welcome Message ─────────────────────────────────────────
export function getWelcomeMessage(): ChatMessage {
  return {
    id: randomUUID(),
    role: 'ai',
    content: `Hey there! I'm your AI co-founder. ${APP_CONFIG.WELCOME_PROMPT} 🌍`,
    timestamp: Date.now(),
  };
}
