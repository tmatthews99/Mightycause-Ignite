// ============================================================
// Mightycause Ignite — Core Type Definitions
// ============================================================

// ── Auth ────────────────────────────────────────────────────
export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  organizationId?: string;
  token: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithProvider: (provider: 'apple' | 'google') => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
}

// ── Chat / AI Co-Founder ────────────────────────────────────
export type MessageRole = 'user' | 'ai' | 'system';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
  isVoice?: boolean;
  audioUri?: string;
}

export interface ChatState {
  messages: ChatMessage[];
  isLoading: boolean;
  isRecording: boolean;
  sendMessage: (content: string, isVoice?: boolean) => Promise<void>;
  setRecording: (recording: boolean) => void;
  clearMessages: () => void;
}

// ── Donations / Money ───────────────────────────────────────
export interface Donation {
  id: string;
  donorName: string;
  donorAvatarUrl?: string;
  amount: number;
  message?: string;
  createdAt: string;
  isAnonymous: boolean;
}

export interface DonationState {
  donations: Donation[];
  totalRaised: number;
  impactCount: number;
  isLoading: boolean;
  fetchDonations: () => Promise<void>;
  addDonation: (donation: Donation) => void;
}

// ── Impact ──────────────────────────────────────────────────
export interface ImpactItem {
  id: string;
  type: 'reel' | 'graphic' | 'story';
  title: string;
  description: string;
  imageUrl: string;
  shareUrl: string;
  createdAt: string;
}

// ── Supporters ──────────────────────────────────────────────
export interface Supporter {
  id: string;
  name: string;
  avatarUrl?: string;
  totalDonated: number;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  lastDonation: string;
  message?: string;
}

export interface SupporterPost {
  id: string;
  supporterId: string;
  supporterName: string;
  supporterAvatarUrl?: string;
  content: string;
  reactions: number;
  createdAt: string;
}

// ── Grow ────────────────────────────────────────────────────
export interface GrowSuggestion {
  id: string;
  title: string;
  description: string;
  action: string;
  category: 'social' | 'email' | 'event' | 'content';
  estimatedImpact: string;
  createdAt: string;
}

// ── Navigation ──────────────────────────────────────────────
export type RootTabParamList = {
  Home: undefined;
  Money: undefined;
  Impact: undefined;
  Supporters: undefined;
  Grow: undefined;
};

// ── API ─────────────────────────────────────────────────────
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface ApiError {
  message: string;
  code: string;
  status: number;
}
