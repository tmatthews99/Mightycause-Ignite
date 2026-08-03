// ============================================================
// TanStack Query hook for donations — with offline caching
// ============================================================
import { useQuery } from '@tanstack/react-query';
import { fetchDonations, fetchDonationStats } from '../services/donations';
import type { Donation } from '../types';

export function useDonationsQuery() {
  return useQuery<Donation[]>({
    queryKey: ['donations'],
    queryFn: fetchDonations,
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}

export function useDonationStatsQuery() {
  return useQuery<{ totalRaised: number; impactCount: number }>({
    queryKey: ['donation-stats'],
    queryFn: fetchDonationStats,
    staleTime: 15_000,
    refetchInterval: 30_000,
  });
}
