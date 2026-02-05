// ============================================================
// Donation Store (Zustand) — live donation tracking
// ============================================================
import { create } from 'zustand';
import { fetchDonations, fetchDonationStats } from '../services/donations';
import type { Donation, DonationState } from '../types';

export const useDonationStore = create<DonationState>((set) => ({
  donations: [],
  totalRaised: 0,
  impactCount: 0,
  isLoading: false,

  fetchDonations: async () => {
    set({ isLoading: true });
    try {
      const [donations, stats] = await Promise.all([
        fetchDonations(),
        fetchDonationStats(),
      ]);

      set({
        donations,
        totalRaised: stats.totalRaised,
        impactCount: stats.impactCount,
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  addDonation: (donation: Donation) => {
    set((state) => ({
      donations: [donation, ...state.donations],
      totalRaised: state.totalRaised + donation.amount,
      impactCount: state.impactCount + 1,
    }));
  },
}));
