import {
  CreateWorknotePayload,
  RestoreEditHistoryApiResponse,
  RestoreEditHistoryPayload,
  SmartSuggestionsApiResponse,
  UpdateNewVersionPayload,
  UpdateSameVersionPayload,
  UpdateWorknotePayload,
  WorknoteApiResponse,
  WorknoteVersion,
  WorknotesListApiResponse,
  worknoteService,
} from '@/dataServices/bebot/worknote';
import { useWorknoteUI } from '@/zustand/stores/worknoteEdit';
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from 'react-query';

/* ----------------------------- Queries ----------------------------- */

// Infinite scroll: fetch user worknotes
export const useInfiniteWorknotes = ({
  keyName = 'infinite_worknotes',
  payload,
  isEnabled = true,
  staleTime = 5 * 60 * 1000,
}: {
  keyName?: string;
  payload?: { page?: number; limit?: number };
  isEnabled?: boolean;
  staleTime?: number;
}) => {
  return useInfiniteQuery({
    queryKey: [keyName, payload],
    queryFn: async ({ pageParam = 1 }) => {
      const pagePayload = { ...payload, page: pageParam, limit: 20 };
      return worknoteService.getUserWorknotes(pagePayload);
    },
    enabled: isEnabled,
    getNextPageParam: (lastPage: WorknotesListApiResponse) => {
      const nextPage = (lastPage.metadata?.current_page || 0) + 1;
      return nextPage <= lastPage.metadata?.total_pages ? nextPage : null;
    },
    keepPreviousData: true,
    staleTime,
  });
};

// Fetch a single worknote by id
export const useWorknote = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['worknote', id],
    queryFn: () => worknoteService.getWorknoteById(id),
    enabled: enabled && !!id,
    staleTime: 5 * 60 * 1000,
  });
};

// Fetch worknote versions
export const useWorknoteVersions = (id: string, enabled: boolean = true) => {
  return useQuery<WorknoteVersion[]>({
    queryKey: ['worknote_versions', id],
    queryFn: async () => {
      const response = await worknoteService.getWorknoteVersions(id);
      // response should already be an array
      return response || [];
    },
    enabled: enabled && !!id,
    staleTime: Infinity, // ✅ Keep data fresh indefinitely - only refetch on explicit invalidation
    cacheTime: 30 * 60 * 1000, // Keep cached for 30 minutes
    refetchOnMount: false, // ✅ Don't refetch on component mount if data exists
    refetchOnWindowFocus: false, // ✅ Don't refetch when window regains focus
  });
};

// Fetch smart suggestions for worknote content
export const useSmartSuggestions = (
  payload: { worknote_id: string },
  enabled: boolean = false,
) => {
  return useQuery<SmartSuggestionsApiResponse>({
    queryKey: ['smart_suggestions', payload.worknote_id],
    queryFn: () => worknoteService.getSmartSuggestions(payload),
    enabled: enabled && !!payload.worknote_id,
    staleTime: 0, // Don't cache suggestions, always fetch fresh
    retry: 1, // Only retry once on failure
  });
};

/* ---------------------------- Mutations ---------------------------- */

// Create worknote
export const useCreateWorknote = () => {
  const queryClient = useQueryClient();
  return useMutation(
    (payload: CreateWorknotePayload) => worknoteService.createWorknote(payload),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['infinite_worknotes']);
      },
      onError: (error) => {
        console.error('Failed to create worknote:', error);
      },
    },
  );
};

// Update worknote content only (no version creation)
export const useUpdateWorknote = () => {
  const queryClient = useQueryClient();
  return useMutation(
    ['updateWorknote'],
    async (payload: UpdateWorknotePayload) => {
      const updated = await worknoteService.updateWorknote(payload);
      return updated;
    },
    {
      onSuccess: (variables) => {
        // Invalidate the specific worknote query to force refetch with updated data
        queryClient.invalidateQueries(['worknote', variables.id]);
        queryClient.invalidateQueries(['worknote_versions', variables.id]);
        queryClient.invalidateQueries(['infinite_worknotes']);
      },
      onError: (error) => {
        console.error('Failed to update worknote:', error);
      },
    },
  );
};

// NEW: Update same version (preserves edit history, no version increment)
export const useUpdateSameVersion = () => {
  const queryClient = useQueryClient();
  return useMutation(
    ['updateSameVersion'],
    async (payload: UpdateSameVersionPayload) => {
      const updated = await worknoteService.updateSameVersion(payload);
      return updated;
    },
    {
      onSuccess: async (_data, variables) => {
        // ✅ Invalidate and refetch worknote to get updated edit_history from API
        queryClient.invalidateQueries(['worknote', variables.id]);
        queryClient.invalidateQueries(['infinite_worknotes']);

        // ✅ Force refetch of worknote data to get updated edit history
        await queryClient.refetchQueries({
          queryKey: ['worknote', variables.id],
          exact: true,
        });
        // DON'T invalidate versions query since version didn't change
      },
      onError: (error) => {
        console.error('Failed to update same version:', error);
      },
    },
  );
};

// NEW: Update as new version (increments version)
export const useUpdateNewVersion = () => {
  const queryClient = useQueryClient();
  return useMutation(
    ['updateNewVersion'],
    async (payload: UpdateNewVersionPayload) => {
      const updated = await worknoteService.updateNewVersion(payload);
      return updated;
    },
    {
      onSuccess: async (_data, variables) => {
        // ✅ Invalidate queries to mark them as stale
        queryClient.invalidateQueries(['worknote', variables.id]);
        queryClient.invalidateQueries(['infinite_worknotes']);

        // ✅ Force refetch of both versions and worknote data after save
        await Promise.all([
          // Refetch versions to show new version in dropdown
          queryClient.refetchQueries({
            queryKey: ['worknote_versions', variables.id],
            exact: true,
          }),
          // Refetch worknote to get updated edit_history for the new version
          queryClient.refetchQueries({
            queryKey: ['worknote', variables.id],
            exact: true,
          }),
        ]);
      },
      onError: (error) => {
        console.error('Failed to update new version:', error);
      },
    },
  );
};

// Delete worknote
export const useDeleteWorknote = () => {
  const queryClient = useQueryClient();
  return useMutation((id: string) => worknoteService.deleteWorknote(id), {
    onSuccess: () => {
      queryClient.invalidateQueries(['infinite_worknotes']);
    },
    onError: (error) => {
      console.error('Failed to delete worknote:', error);
    },
  });
};

// Restore worknote version
export const useRestoreWorknoteVersion = () => {
  const queryClient = useQueryClient();
  return useMutation(
    (payload: { worknoteId: string; versionId: string }) =>
      worknoteService.restoreWorknoteVersion({
        worknote_id: payload.worknoteId,
        version_number: payload.versionId,
      }),
    {
      onSuccess: (data: WorknoteApiResponse) => {
        // eslint-disable-next-line no-underscore-dangle
        queryClient.invalidateQueries(['worknote', data.data._id]);
        // eslint-disable-next-line no-underscore-dangle
        queryClient.invalidateQueries(['worknote_versions', data.data._id]);
        queryClient.invalidateQueries(['infinite_worknotes']);
      },
      onError: (error) => {
        console.error('Failed to restore worknote version:', error);
      },
    },
  );
};

// Restore worknote to specific edit history
export const useRestoreWorknoteEditHistory = () => {
  const queryClient = useQueryClient();
  return useMutation(
    (payload: RestoreEditHistoryPayload) =>
      worknoteService.restoreWorknoteEditHistory(payload),
    {
      onSuccess: (data: RestoreEditHistoryApiResponse) => {
        // Invalidate queries to refetch updated worknote data
        queryClient.invalidateQueries(['worknote', data.data.worknote_id]);
        queryClient.invalidateQueries([
          'worknote_versions',
          data.data.worknote_id,
        ]);
        queryClient.invalidateQueries(['infinite_worknotes']);
      },
      onError: (error) => {
        console.error('Failed to restore worknote edit history:', error);
      },
    },
  );
};

// Compare worknote versions
export const useCompareWorknoteVersion = () => {
  return useMutation(
    (payload: { worknoteId: string; versionIds: string[] }) =>
      worknoteService.compareWorknoteVersion(payload),
    {
      onSuccess: (data) => {
        console.warn('useCompareWorknoteVersion hook:', data);
      },
      onError: (error) => {
        console.error('Failed to compare worknote version:', error);
      },
    },
  );
};

export const useAddWorknoteToFiles = () => {
  const queryClient = useQueryClient();

  return useMutation(
    (payload: {
      worknote_id: string;
      format: 'pdf' | 'docx' | 'txt' | 'worknote';
      version_number: number;
      project_id?: string;
      chat_room_id: string;
    }) =>
      worknoteService.addWorknoteToFiles({
        worknote_id: payload.worknote_id,
        format: payload.format,
        version_number: payload.version_number,
        project_id: payload.project_id,
        chat_room_id: payload.chat_room_id,
      }),
    {
      onSuccess: (data: WorknoteApiResponse) => {
        // 🔄 invalidate queries that might be affected
        // eslint-disable-next-line no-underscore-dangle
        queryClient.invalidateQueries(['worknote', data.data._id]);
        queryClient.invalidateQueries(['files']); // optional if you have files list
        queryClient.invalidateQueries(['infinite_worknotes']);
      },
      onError: (error) => {
        console.error('API ADD TO FILES not working:', error);
      },
    },
  );
};

/* ------------------------ Composite Hooks ------------------------ */

/**
 * Custom hook that combines the selected worknote ID from Zustand
 * with React Query to fetch the full worknote data
 */
export const useSelectedWorknote = () => {
  const { selectedWorknoteId } = useWorknoteUI();

  const { data, isLoading, error, refetch } = useWorknote(
    selectedWorknoteId || '',
    !!selectedWorknoteId,
  );

  return {
    selectedWorknoteId,
    worknoteData: data?.data || null,
    isLoading,
    error,
    refetch,
    hasSelectedWorknote: !!selectedWorknoteId,
  };
};
