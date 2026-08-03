// ============================================================
// TanStack Query hook for grow suggestions
// ============================================================
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../services/api';
import type { GrowSuggestion } from '../types';

const MOCK_SUGGESTIONS: GrowSuggestion[] = [
  {
    id: '1',
    title: 'Post at 7pm for 4x shares',
    description:
      'Your audience is most active between 7-9pm. I can create a compelling post about your latest milestone. Want me to draft it?',
    action: 'Create Post',
    category: 'social',
    estimatedImpact: '4x more shares',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Send thank-you emails',
    description:
      "You have 3 new donors who haven't been thanked yet. A personalized email can increase repeat donations by 40%.",
    action: 'Draft Emails',
    category: 'email',
    estimatedImpact: '40% repeat rate',
    createdAt: new Date(Date.now() - 86_400_000).toISOString(),
  },
  {
    id: '3',
    title: 'Share a behind-the-scenes video',
    description:
      'Videos showing your work get 3x engagement. Record a quick 30-second clip showing impact in action.',
    action: 'Record Video',
    category: 'content',
    estimatedImpact: '3x engagement',
    createdAt: new Date(Date.now() - 172_800_000).toISOString(),
  },
  {
    id: '4',
    title: 'Host a virtual coffee chat',
    description:
      'Invite your top 5 supporters to a casual Zoom call. Personal connections increase average donation by 60%.',
    action: 'Schedule Event',
    category: 'event',
    estimatedImpact: '60% avg increase',
    createdAt: new Date(Date.now() - 259_200_000).toISOString(),
  },
];

async function fetchSuggestions(): Promise<GrowSuggestion[]> {
  try {
    const response = await apiClient.get<GrowSuggestion[]>('/api/v1/grow/suggestions');
    return response.data;
  } catch {
    return MOCK_SUGGESTIONS;
  }
}

export function useGrowSuggestionsQuery() {
  return useQuery<GrowSuggestion[]>({
    queryKey: ['grow-suggestions'],
    queryFn: fetchSuggestions,
    staleTime: 60_000,
  });
}

export function useAcceptSuggestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      try {
        await apiClient.post(`/api/v1/grow/suggestions/${id}/accept`);
      } catch {
        // Mock — just remove from cache
      }
    },
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: ['grow-suggestions'] });
      const previous = queryClient.getQueryData<GrowSuggestion[]>(['grow-suggestions']);

      queryClient.setQueryData<GrowSuggestion[]>(
        ['grow-suggestions'],
        (old) => old?.filter((s) => s.id !== id) ?? [],
      );

      return { previous };
    },
    onError: (_err, _id, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['grow-suggestions'], context.previous);
      }
    },
  });
}

export function useDismissSuggestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      try {
        await apiClient.post(`/api/v1/grow/suggestions/${id}/dismiss`);
      } catch {
        // Mock — just remove from cache
      }
    },
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: ['grow-suggestions'] });
      const previous = queryClient.getQueryData<GrowSuggestion[]>(['grow-suggestions']);

      queryClient.setQueryData<GrowSuggestion[]>(
        ['grow-suggestions'],
        (old) => old?.filter((s) => s.id !== id) ?? [],
      );

      return { previous };
    },
    onError: (_err, _id, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['grow-suggestions'], context.previous);
      }
    },
  });
}
