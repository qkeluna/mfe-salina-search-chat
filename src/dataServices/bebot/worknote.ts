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

export interface EditHistoryEntry {
  edit_id: number;
  version_number: number;
  timestamp: string;
  type:
    | 'create'
    | 'content_update'
    | 'title_update'
    | 'formatting'
    | 'major_change'
    | 'minor_edit'
    | 'restore_edit';
  edited_by: string;
  summary: string;
  previous_content?: string;
  new_content?: string;
  content?: string;
  created_new_version?: boolean;
  restored_from?: {
    version_number: number;
    edit_id: number;
    timestamp: string;
  };
}

export interface UpdateWorknotePayload {
  id: string;
  title?: string;
  content?: string;
  tags?: string[];
  is_public?: boolean;
  folder_id?: string | null;
  project_id?: string | null;
  // NEW: Add edit history fields
  create_new_version?: boolean; // Default: true (current behavior)
  new_edit_entry?: {
    type: 'content_update' | 'title_update' | 'formatting';
    summary: string;
    previous_content?: string;
    new_content?: string;
  };
}

// Separate payload types for clarity
export interface UpdateSameVersionPayload {
  id: string;
  title?: string;
  content?: string;
  tags?: string[];
  is_public?: boolean;
  folder_id?: string | null;
  project_id?: string | null;
  version_number?: number; // ✅ Specify which version to update
  new_edit_entry: {
    type: 'content_update' | 'title_update' | 'formatting';
    summary: string;
    previous_content?: string;
    new_content?: string;
    version_number: number;
  };
}

export interface UpdateNewVersionPayload {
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
  // NEW: Add edit history
  edit_history: EditHistoryEntry[];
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
  edit_history?: EditHistoryEntry[]; // Add edit history to version data
}

export interface WorknoteVersionsApiResponse {
  success: boolean;
  server_response: string;
  data: WorknoteVersion[];
  metadata: any;
}

export interface SmartSuggestion {
  id: number;
  type: 'delete' | 'replace' | 'insert';
  category: 'formatting' | 'grammar' | 'punctuation' | 'clarity' | 'engagement';
  original: string;
  suggested_text: string;
  deleted_text?: string; // For delete operations
  explanation: string;
  original_text: string;
  change_type: 'delete' | 'replace' | 'insert';
  start_position: number;
  end_position: number;
  inserted_text?: string; // For insert operations
  insertion_position?: number; // For insert operations
  original_start_position?: number; // For insert operations
  original_end_position?: number; // For insert operations
}

export interface SmartSuggestionsApiResponse {
  success: boolean;
  message: string;
  data: {
    smart_suggestions: SmartSuggestion[];
  };
}

export interface RestoreEditHistoryPayload {
  worknote_id: string;
  version_number: number;
  edit_id: number;
}

export interface RestoreEditHistoryApiResponse {
  success: boolean;
  server_response: string;
  data: {
    worknote_id: string;
    restored_from_version: number;
    restored_from_edit: number;
    new_edit_id: number;
    current_version: number;
    message: string;
  };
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

  // ========================================
  // NEW: Separate functions for version handling
  // ========================================
  // These functions provide clear separation between:
  // 1. Same version updates: preserves edit_history, no version increment
  // 2. New version updates: creates new version, clears edit history

  // NEW: Update same version (preserves edit history, no version increment)
  updateSameVersion: async (payload: UpdateSameVersionPayload) => {
    const response = await PUT<WorknoteApiResponse, any>({
      url: WORKNOTE.UPDATE_WORKNOTE,
      data: {
        id: payload.id,
        content: payload.content,
        title: payload.title,
        tags: payload.tags,
        is_public: payload.is_public,
        folder_id: payload.folder_id,
        project_id: payload.project_id,
        // ✅ Map to the new API schema
        change_summary: payload.new_edit_entry?.summary || 'Content updated',
        type: payload.new_edit_entry?.type || 'content_update',
        target_version_number: payload.version_number, // ✅ Use the new field name
        create_new_version: false, // Explicitly set to false
      },
    });
    return response.data;
  },

  // NEW: Update as new version (increments version)
  updateNewVersion: async (payload: UpdateNewVersionPayload) => {
    const response = await PUT<WorknoteApiResponse, any>({
      url: WORKNOTE.UPDATE_WORKNOTE,
      data: {
        id: payload.id,
        content: payload.content,
        title: payload.title,
        tags: payload.tags,
        is_public: payload.is_public,
        folder_id: payload.folder_id,
        project_id: payload.project_id,
        // ✅ For new version creation
        change_summary: 'New version created',
        type: 'major_change',
        create_new_version: true, // Explicitly set to true
        // Note: target_version_number is ignored when create_new_version: true
      },
    });
    return response.data;
  },

  // NEW: Get worknote for same version updates (includes edit_history)
  getWorknoteForSameVersionUpdate: async (id: string) => {
    const response = await GET<WorknoteApiResponse>({
      url: WORKNOTE.GET_USER_WORKNOTE_BY_ID(id),
    });
    return response.data;
  },

  // NEW: Get worknote versions for new version updates
  getWorknoteForNewVersionUpdate: async (id: string) => {
    const response = await GET<WorknoteVersionsApiResponse>({
      url: WORKNOTE.GET_WORKNOTE_VERSIONS(id),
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

  restoreWorknoteEditHistory: async (payload: RestoreEditHistoryPayload) => {
    const response = await POST<RestoreEditHistoryApiResponse>({
      url: WORKNOTE.RESTORE_WORKNOTE_EDIT_HISTORY,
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

  getSmartSuggestions: async (payload: { worknote_id: string }) => {
    const response = await POST<SmartSuggestionsApiResponse>({
      url: WORKNOTE.SMART_SUGGESTIONS,
      data: payload,
    });
    return response.data;
    // const mockData = {
    //   data: {
    //     smart_suggestions: [
    //       {
    //         id: 1,
    //         suggested_text:
    //           'The anticipated earthquake is projected to have a magnitude of 7.2 or greater',
    //         explanation:
    //           "The phrase 'is projected to have' provides clarity and precision, emphasizing that this is an estimate based on scientific assessment.",
    //         original_text:
    //           'The anticipated earthquake could have a magnitude of 7.2 or higher',
    //         change_type: 'replace',
    //         start_position: 387,
    //         end_position: 453,
    //       },
    //       {
    //         id: 2,
    //         suggested_text: 'consequences that could be devastating.',
    //         explanation:
    //           "Adding 'that could be devastating' reinforces the potential severity of the consequences, making the statement more impactful.",
    //         original_text: 'consequences.',
    //         change_type: 'replace',
    //         start_position: 479,
    //         end_position: 492,
    //       },
    //       {
    //         id: 4,
    //         suggested_text:
    //           'rendering the potential occurrence of the Big One a critical concern.',
    //         explanation:
    //           "Changing 'making' to 'rendering' adds sophistication to the writing and emphasizes the urgency of the situation.",
    //         original_text:
    //           'making the occurrence of the Big One a pressing concern.',
    //         change_type: 'replace',
    //         start_position: 971,
    //         end_position: 1027,
    //       },
    //       {
    //         id: 5,
    //         suggested_text:
    //           'Critical infrastructure, including roads, bridges, hospitals, and utilities, could suffer severe damage',
    //         explanation:
    //           'The use of dashes streamlines the sentence and presents the information more concisely, reducing wordiness.',
    //         original_text:
    //           'Critical infrastructure, including roads, bridges, hospitals, and utilities, could suffer severe damage',
    //         change_type: 'replace',
    //         start_position: 1305,
    //         end_position: 1408,
    //       },
    //       {
    //         id: 6,
    //         suggested_text:
    //           'along with the costs associated with rebuilding efforts.',
    //         explanation:
    //           'This phrasing is more specific and emphasizes that rebuilding efforts incur costs, enhancing clarity.',
    //         original_text: 'and the cost of rebuilding.',
    //         change_type: 'replace',
    //         start_position: 1644,
    //         end_position: 1671,
    //       },
    //       {
    //         id: 7,
    //         suggested_text:
    //           'necessitating immediate emergency shelters and durable housing solutions.',
    //         explanation:
    //           "Replacing 'requiring' with 'necessitating' adds urgency, and 'durable' strengthens the impact of the housing solutions described.",
    //         original_text:
    //           'requiring emergency shelter and long-term housing solutions.',
    //         change_type: 'replace',
    //         start_position: 1788,
    //         end_position: 1848,
    //       },
    //       {
    //         id: 8,
    //         suggested_text:
    //           'to ensure that new constructions are resilient against significant seismic activity.',
    //         explanation:
    //           "'Resilient against' is a more active phrasing that conveys strength and emphasizes the goal of the building codes.",
    //         original_text:
    //           'to ensure that new constructions can withstand significant seismic activity.',
    //         change_type: 'replace',
    //         start_position: 2170,
    //         end_position: 2246,
    //       },
    //       {
    //         id: 9,
    //         suggested_text: 'to practice effective evacuation procedures',
    //         inserted_text: 'effective',
    //         explanation:
    //           "Inserting the word 'effective' enhances the clarity of the drills being conducted, emphasizing their purpose.",
    //         original_text: 'to practice evacuation procedures',
    //         change_type: 'insert',
    //         start_position: 2752,
    //         end_position: 2785,
    //         insertion_position: 2764,
    //       },
    //       {
    //         id: 10,
    //         suggested_text:
    //           'highlights the critical need for comprehensive disaster preparedness and risk reduction strategies.',
    //         explanation:
    //           "Replacing 'underscores' with 'highlights' makes the text more straightforward, and 'critical need for' emphasizes the urgency for preparedness.",
    //         original_text:
    //           'underscores the importance of comprehensive disaster preparedness and risk reduction strategies.',
    //         change_type: 'replace',
    //         start_position: 2888,
    //         end_position: 2984,
    //       },
    //     ],
    //   },
    //   message: 'Smart suggestion content successfully processed.',
    //   success: true,
    // };

    // return mockData;
  },
};
