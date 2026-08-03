// ============================================================
// App Configuration
// ============================================================

export const API_CONFIG = {
  /** Base URL for the Rails API — swap for your real server */
  BASE_URL: process.env.EXPO_PUBLIC_API_URL || 'https://api.mightycause.com',

  /** Action Cable WebSocket endpoint */
  WS_URL: process.env.EXPO_PUBLIC_WS_URL || 'wss://api.mightycause.com/cable',

  /** Request timeout in ms */
  TIMEOUT: 15_000,
} as const;

export const AI_CONFIG = {
  /** OpenAI API key for Whisper transcription (stub) */
  OPENAI_API_KEY: process.env.EXPO_PUBLIC_OPENAI_API_KEY || '',

  /** Rails AI chat endpoint */
  CHAT_ENDPOINT: '/api/v1/ai/chat',

  /** Rails voice transcription endpoint */
  TRANSCRIBE_ENDPOINT: '/api/v1/ai/transcribe',
} as const;

export const APP_CONFIG = {
  APP_NAME: 'Mightycause Ignite',
  VERSION: '1.0.0',

  /** First-launch AI greeting */
  WELCOME_PROMPT: "Tell me what you want to change in the world.",

  /** Max recording duration in ms */
  MAX_RECORDING_DURATION: 30_000,
} as const;
