// ============================================================
// TanStack Query hook for supporters
// ============================================================
import { useQuery } from '@tanstack/react-query';
import apiClient from '../services/api';
import type { Supporter, SupporterPost } from '../types';

const MOCK_TOP_SUPPORTERS: Supporter[] = [
  {
    id: '1',
    name: 'Emily Davis',
    totalDonated: 500,
    tier: 'gold',
    lastDonation: new Date(Date.now() - 86_400_000).toISOString(),
  },
  {
    id: '2',
    name: 'Mike Chen',
    totalDonated: 325,
    tier: 'silver',
    lastDonation: new Date(Date.now() - 172_800_000).toISOString(),
  },
  {
    id: '3',
    name: 'Sarah Johnson',
    totalDonated: 200,
    tier: 'silver',
    lastDonation: new Date(Date.now() - 259_200_000).toISOString(),
  },
];

const MOCK_POSTS: SupporterPost[] = [
  {
    id: '1',
    supporterId: '1',
    supporterName: 'Emily Davis',
    content: "So proud to support this initiative! Can't wait to see more kids get laptops.",
    reactions: 12,
    createdAt: new Date(Date.now() - 3_600_000).toISOString(),
  },
  {
    id: '2',
    supporterId: '2',
    supporterName: 'Mike Chen',
    content: 'Just donated again — matching my friend\'s contribution! Who else is in?',
    reactions: 8,
    createdAt: new Date(Date.now() - 7_200_000).toISOString(),
  },
  {
    id: '3',
    supporterId: '3',
    supporterName: 'Sarah Johnson',
    content: 'Shared your story with my book club. Three new donors incoming!',
    reactions: 15,
    createdAt: new Date(Date.now() - 86_400_000).toISOString(),
  },
];

async function fetchTopSupporters(): Promise<Supporter[]> {
  try {
    const response = await apiClient.get<Supporter[]>('/api/v1/supporters/top');
    return response.data;
  } catch {
    return MOCK_TOP_SUPPORTERS;
  }
}

async function fetchSupporterPosts(): Promise<SupporterPost[]> {
  try {
    const response = await apiClient.get<SupporterPost[]>('/api/v1/supporters/posts');
    return response.data;
  } catch {
    return MOCK_POSTS;
  }
}

export function useTopSupportersQuery() {
  return useQuery<Supporter[]>({
    queryKey: ['top-supporters'],
    queryFn: fetchTopSupporters,
    staleTime: 60_000,
  });
}

export function useSupporterPostsQuery() {
  return useQuery<SupporterPost[]>({
    queryKey: ['supporter-posts'],
    queryFn: fetchSupporterPosts,
    staleTime: 30_000,
  });
}
