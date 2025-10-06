// worknote.ts (service)
import { useAxios } from '@/hooks/useAxios';
import { WORKNOTE } from '@/shared/endpoints/endpoints';

// ======================
// Types
// ======================
export interface CreateWorknotePayload {
  title: string;
  content: string;
  tags?: string[];
  is_public?: boolean;
  folder_id?: string | null;
  project_id?: string | null;
}

export interface UpdateWorknotePayload {
  id: string;
  title?: string;
  content?: string;
  tags?: string[];
  is_public?: boolean;
  folder_id?: string | null;
  project_id?: string | null;
}

export interface WorknoteData {
  _id: string;
  title: string;
  content: string;
  current_version: number;
  total_versions: number;
  tags: string[];
  is_public: boolean;
  folder_id: string | null;
  project_id: string | null;
  created_by: string;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
  last_edited_at: string;
  status: string;
}

export interface WorknoteApiResponse {
  success: boolean;
  server_response: string;
  data: WorknoteData;
}

export interface WorknotesListApiResponse {
  success: boolean;
  server_response: string;
  data: WorknoteData[];
  metadata: {
    total: number;
    count: number;
    per_page: number;
    current_page: number;
    total_pages: number;
  };
}

export interface WorknoteVersion {
  [x: string]: any;
  id: string;
  versionNumber: number;
  content: string;
  label: string;
  createdAt: string;
}

export interface WorknoteVersionsApiResponse {
  success: boolean;
  server_response: string;
  data: WorknoteVersion[];
  metadata: any;
}

// ======================
// Axios Instance
// ======================
const { GET, POST, PUT, DELETE } = useAxios();

// ======================
// Raw API Functions
// ======================
export const worknoteService = {
  getUserWorknotes: async (payload?: { page?: number; limit?: number }) => {
    const response = await GET<WorknotesListApiResponse>({
      url: WORKNOTE.GET_USER_WORKNOTES,
      params: payload,
    });
    return response.data;
  },

  getWorknoteById: async (id: string) => {
    const response = await GET<WorknoteApiResponse>({
      url: WORKNOTE.GET_USER_WORKNOTE_BY_ID(id),
    });
    return response.data;
  },

  getWorknoteVersions: async (id: string) => {
    const response = await GET<WorknoteVersionsApiResponse>({
      url: WORKNOTE.GET_WORKNOTE_VERSIONS(id),
    });
    return response.data.data; // <-- Return only the array of versions
  },

  createWorknote: async (payload: CreateWorknotePayload) => {
    const response = await POST<WorknoteApiResponse>({
      url: WORKNOTE.CREATE_WORKNOTE,
      data: payload,
    });
    return response.data;
  },

  updateWorknote: async (payload: UpdateWorknotePayload) => {
    const response = await PUT<undefined, UpdateWorknotePayload>({
      url: WORKNOTE.UPDATE_WORKNOTE,
      data: payload,
    });
    return response.data;
  },

  restoreWorknoteVersion: async (payload: {
    worknote_id: string;
    version_number: string;
  }) => {
    const response = await POST<WorknoteApiResponse>({
      url: WORKNOTE.RESTORE_WORKNOTE_VERSION,
      data: payload,
    });
    return response.data;
  },

  compareWorknoteVersion: async (payload: {
    worknoteId: string;
    versionIds: string[];
  }) => {
    const response = await POST<{ diff: string }>({
      url: WORKNOTE.COMPARE_WORKNOTE_VERSION,
      data: payload,
    });
    return response.data;
  },

  addWorknoteToFiles: async (payload: {
    worknote_id: string;
    format?: string;
    version_number?: number;
    project_id?: string;
    chat_room_id?: string;
  }) => {
    const response = await POST<WorknoteApiResponse>({
      url: WORKNOTE.ADD_WORKNOTE_TO_FILES,
      data: payload,
    });
    return response.data;
  },

  deleteWorknote: async (id: string) => {
    const response = await DELETE<undefined, undefined>({
      url: WORKNOTE.DELETE_WORKNOTE(id),
    });
    return response.data;
  },
  exportWorknote: async (id: string, format: string = 'pdf') => {
    const response = await GET<Blob>({
      url: WORKNOTE.GET_DOWNLOAD_EXPORTED_WORKNOTE(id, format),
      responseType: 'blob', // <-- important
    } as any);
    return response.data;
  },
};
