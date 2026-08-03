// ============================================================
// Donations Service — fetch from Rails API (mock-ready)
// ============================================================
import apiClient from './api';
import type { Donation } from '../types';

// ── Mock Data ───────────────────────────────────────────────
const MOCK_DONATIONS: Donation[] = [
  {
    id: '1',
    donorName: 'Sarah Johnson',
    amount: 50,
    message: 'Keep up the amazing work! 💪',
    createdAt: new Date(Date.now() - 60_000).toISOString(),
    isAnonymous: false,
  },
  {
    id: '2',
    donorName: 'Anonymous',
    amount: 100,
    message: 'Proud to support this cause',
    createdAt: new Date(Date.now() - 300_000).toISOString(),
    isAnonymous: true,
  },
  {
    id: '3',
    donorName: 'Mike Chen',
    amount: 25,
    createdAt: new Date(Date.now() - 600_000).toISOString(),
    isAnonymous: false,
  },
  {
    id: '4',
    donorName: 'Emily Davis',
    amount: 200,
    message: 'This is exactly what our community needs!',
    createdAt: new Date(Date.now() - 1_200_000).toISOString(),
    isAnonymous: false,
  },
  {
    id: '5',
    donorName: 'Alex Rivera',
    amount: 75,
    message: "You're making a difference!",
    createdAt: new Date(Date.now() - 3_600_000).toISOString(),
    isAnonymous: false,
  },
];

// ── API Calls ───────────────────────────────────────────────
export async function fetchDonations(): Promise<Donation[]> {
  try {
    const response = await apiClient.get<Donation[]>('/api/v1/donations');
    return response.data;
  } catch {
    // Return mock data when API is unavailable
    return MOCK_DONATIONS;
  }
}

export async function fetchDonationStats(): Promise<{
  totalRaised: number;
  impactCount: number;
}> {
  try {
    const response = await apiClient.get<{
      totalRaised: number;
      impactCount: number;
    }>('/api/v1/donations/stats');
    return response.data;
  } catch {
    // Mock stats
    return {
      totalRaised: 2_847,
      impactCount: 142,
    };
  }
}
