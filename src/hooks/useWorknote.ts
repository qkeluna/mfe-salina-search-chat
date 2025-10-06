import {
  CreateWorknotePayload,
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
    staleTime: 5 * 60 * 1000,
  });
};

/* ---------------------------- Mutations ---------------------------- */

// Create worknote
export const useCreateWorknote = () => {
  const queryClient = useQueryClient();
  return useMutation(
    (payload: CreateWorknotePayload) => worknoteService.createWorknote(payload),
    {
      onSuccess: (data: WorknoteApiResponse) => {
        // eslint-disable-next-line no-console
        console.log('✅ Hook SUCCESS - useCreateWorknote:', data);
        queryClient.invalidateQueries(['infinite_worknotes']);
      },
      onError: (error) => {
        // eslint-disable-next-line no-console
        console.log('❌ API POST not working - useCreateWorknote hook:', error);
      },
    },
  );
};

// Update worknote content only (no version creation)
export const useUpdateWorknote = () => {
  const queryClient = useQueryClient();
  return useMutation(
    async (payload: UpdateWorknotePayload) => {
      const updated = await worknoteService.updateWorknote(payload);
      return updated;
    },
    {
      onSuccess: (data, variables) => {
        // eslint-disable-next-line no-console
        console.log('✅ Hook SUCCESS - useUpdateWorknote:', data);
        queryClient.setQueryData(['worknote', variables.id], data);
        queryClient.invalidateQueries(['worknote_versions', variables.id]);
        queryClient.invalidateQueries(['infinite_worknotes']);
      },
      onError: (error) => {
        // eslint-disable-next-line no-console
        console.log('❌ API PUT not working - useUpdateWorknote hook:', error);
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
      // eslint-disable-next-line no-console
      console.log('API DELETE not working - useDeleteWorknote hook:', error);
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
        // eslint-disable-next-line no-console
        console.log('✅ Hook SUCCESS - useRestoreWorknoteVersion:', data);
        // eslint-disable-next-line no-underscore-dangle
        queryClient.invalidateQueries(['worknote', data.data._id]);
        // eslint-disable-next-line no-underscore-dangle
        queryClient.invalidateQueries(['worknote_versions', data.data._id]);
        queryClient.invalidateQueries(['infinite_worknotes']);
      },
      onError: (error) => {
        // eslint-disable-next-line no-console
        console.log(
          '❌ API POST not working - useRestoreWorknoteVersion hook:',
          error,
        );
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
        // eslint-disable-next-line no-console
        console.log('✅ Hook SUCCESS - useCompareWorknoteVersion:', data);
      },
      onError: (error) => {
        // eslint-disable-next-line no-console
        console.log(
          '❌ API POST not working - useCompareWorknoteVersion hook:',
          error,
        );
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
