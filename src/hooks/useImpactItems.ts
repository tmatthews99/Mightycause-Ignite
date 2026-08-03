// ============================================================
// TanStack Query hook for impact items
// ============================================================
import { useQuery } from '@tanstack/react-query';
import apiClient from '../services/api';
import type { ImpactItem } from '../types';

const MOCK_IMPACT: ImpactItem[] = [
  {
    id: '1',
    type: 'graphic',
    title: 'Your First $1,000!',
    description: "You've raised $1,000 — that's 20 kids with new laptops! Share this milestone.",
    imageUrl: 'https://picsum.photos/seed/impact1/400/500',
    shareUrl: 'https://mightycause.com/share/milestone-1',
    createdAt: new Date(Date.now() - 3_600_000).toISOString(),
  },
  {
    id: '2',
    type: 'reel',
    title: 'Community Spotlight',
    description: 'Meet the first student who received a laptop through your program.',
    imageUrl: 'https://picsum.photos/seed/impact2/400/500',
    shareUrl: 'https://mightycause.com/share/spotlight-1',
    createdAt: new Date(Date.now() - 86_400_000).toISOString(),
  },
  {
    id: '3',
    type: 'story',
    title: 'Week in Review',
    description: 'This week: 5 new donors, $340 raised, and 7 laptops delivered!',
    imageUrl: 'https://picsum.photos/seed/impact3/400/500',
    shareUrl: 'https://mightycause.com/share/weekly-1',
    createdAt: new Date(Date.now() - 172_800_000).toISOString(),
  },
  {
    id: '4',
    type: 'graphic',
    title: 'Thank You Card',
    description: 'A personalized thank-you graphic for your top supporter.',
    imageUrl: 'https://picsum.photos/seed/impact4/400/500',
    shareUrl: 'https://mightycause.com/share/thankyou-1',
    createdAt: new Date(Date.now() - 259_200_000).toISOString(),
  },
];

async function fetchImpactItems(): Promise<ImpactItem[]> {
  try {
    const response = await apiClient.get<ImpactItem[]>('/api/v1/impact');
    return response.data;
  } catch {
    return MOCK_IMPACT;
  }
}

export function useImpactItemsQuery() {
  return useQuery<ImpactItem[]>({
    queryKey: ['impact-items'],
    queryFn: fetchImpactItems,
    staleTime: 60_000,
  });
}
