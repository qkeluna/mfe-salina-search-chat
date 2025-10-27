import {
  EditHistoryEntry,
  SmartSuggestion,
} from '@/dataServices/bebot/worknote';
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

// ======================
// Types
// ======================
export interface DocumentBlock {
  content: string;
  fullBlock: string;
  isComplete: boolean;
}

// ✅ NEW: Track suggestion actions for undo/redo
export interface SuggestionAction {
  id: string; // unique action id
  suggestionId: number; // the suggestion that was acted upon
  suggestion: SmartSuggestion; // full suggestion data
  action: 'accept' | 'reject';
  previousContent: string; // content before action
  timestamp: number;
}

export interface WorknoteEditState {
  content: string;
  title: string; // ✅ Add title field
  hasChanges: boolean;
  lastSavedVersionId: number;
  lastSavedContent: string;
  lastSavedTitle: string; // ✅ Add last saved title
  isLoading: boolean;
  currentVersionNumber: number; // Track which version is currently being viewed
  userSelectedVersion: boolean; // ✅ Track if user manually selected a version
  isStreaming: boolean; // Track if content is currently streaming
  streamingContent: string; // Separate streaming content that gets appended
  documentBlocks: DocumentBlock[]; // Document blocks from BotChat
  isBotTyping: boolean; // Track if bot is currently typing
  hasBeenStreamed: boolean; // ✅ Track if this worknote has been streamed (persisted)
  // NEW: Add edit history
  editHistory: EditHistoryEntry[];
  // NEW: Add smart suggestions state
  smartSuggestions: SmartSuggestion[];
  isShowingSuggestions: boolean;
  isLoadingSmartSuggestions: boolean;
  // ✅ NEW: Track suggestion action history for undo/redo
  suggestionActionHistory: SuggestionAction[];
  suggestionHistoryIndex: number; // Current position in history (-1 means no actions)
  // ✅ NEW: Preview mode for edit history
  previewContent: string | null; // Content being previewed from edit history
  isPreviewMode: boolean; // Whether we're in preview mode
  previewEditId: number | null; // Which edit is being previewed
  // ✅ NEW: Diff highlighting mode (inline in editor)
  isShowingDiff: boolean; // Whether to show diff highlighting in editor
  diffOldContent: string | null; // Original content for comparison
  diffNewContent: string | null; // New content for comparison
}

export interface WorknoteUIState {
  selectedWorknoteId: string | null;
  isWorknotesSidebarOpen: boolean;
  isGenerating: boolean;
  lastCreatedWorknoteId: string | null;
  // Track if any worknote is currently in editing mode
  isAnyWorknoteEditing: boolean;
  editingWorknoteId: string | null;
  // Track processed messages to prevent duplicate worknote creation
  processedMessageIds: Set<string>;
  // Store the last created worknote data for immediate UI display
  lastCreatedWorknote: {
    _id: string;
    title: string;
    content: string;
    current_version?: any;
    created_at?: any;
  } | null;
}

export interface WorknoteEditStore {
  // Content state per worknote
  worknotes: Record<string, WorknoteEditState>;

  // Global UI state
  ui: WorknoteUIState;

  // Content management actions
  initializeWorknote: (
    id: string,
    initialContent: string,
    versionId?: number,
    initialTitle?: string,
    editHistory?: EditHistoryEntry[],
  ) => void;
  setContent: (id: string, content: string) => void;
  markSaved: (id: string, versionId: number, content: string) => void;
  setLoading: (id: string, loading: boolean) => void;
  resetChanges: (id: string) => void;
  clearWorknote: (id: string) => void;
  selectVersion: (id: string, versionNumber: number, content: string) => void;
  setUserSelectedVersion: (id: string, value: boolean) => void;

  // ✅ Title management actions
  setTitle: (id: string, title: string) => void;
  markTitleSaved: (id: string, title: string) => void;
  getTitle: (id: string) => string | null;

  // Streaming content actions
  startStreaming: (id: string) => void;
  appendStreamingContent: (id: string, chunk: string) => void;
  stopStreaming: (id: string, finalContent?: string) => void;

  // Document blocks actions
  setDocumentBlocks: (
    id: string,
    blocks: DocumentBlock[],
    isBotTyping: boolean,
  ) => void;
  clearDocumentBlocks: (id: string) => void;

  // Streaming state actions
  markAsStreamed: (id: string) => void;

  // Cleanup actions
  clearWorknoteState: (worknoteId?: string) => void;
  clearAllWorknoteStates: () => void;

  // UI state actions
  selectWorknote: (id: string | null) => void;
  openWorknotesSidebar: () => void;
  closeWorknotesSidebar: () => void;
  setGenerating: (generating: boolean) => void;
  setLastCreatedWorknote: (id: string | null) => void;
  // Editing state actions
  setWorknoteEditing: (id: string | null, isEditing: boolean) => void;
  // New actions for message tracking and worknote creation
  addProcessedMessageId: (messageId: string) => void;
  isMessageProcessed: (messageId: string) => boolean;
  setLastCreatedWorknoteData: (
    worknote: {
      _id: string;
      title: string;
      content: string;
      current_version?: any;
      created_at?: any;
    } | null,
  ) => void;
  clearProcessedMessages: () => void;

  // Getters
  getWorknoteState: (id: string) => WorknoteEditState | null;
  hasUnsavedChanges: (id: string) => boolean;
  getSelectedWorknoteId: () => string | null;
  isWorknoteSelected: (id: string) => boolean;

  // NEW: Edit history actions
  addEditHistoryEntry: (
    id: string,
    entry: Omit<EditHistoryEntry, 'edit_id' | 'timestamp' | 'edited_by'>,
  ) => void;
  getEditHistory: (id: string) => EditHistoryEntry[];
  setEditHistory: (id: string, editHistory: EditHistoryEntry[]) => void;
  restoreToEditHistoryEntry: (id: string, editId: number) => void;
  clearEditHistory: (id: string) => void;

  // NEW: Smart suggestions actions
  setSmartSuggestions: (id: string, suggestions: SmartSuggestion[]) => void;
  showSuggestions: (id: string) => void;
  hideSuggestions: (id: string) => void;
  acceptSuggestion: (id: string, suggestionId: number) => void;
  rejectSuggestion: (id: string, suggestionId: number) => void;
  clearSuggestions: (id: string) => void;
  setLoadingSmartSuggestions: (id: string, loading: boolean) => void;

  // ✅ NEW: Suggestion history actions for undo/redo
  recordSuggestionAction: (id: string, action: SuggestionAction) => void;
  undoSuggestionAction: (id: string) => SuggestionAction | null;
  redoSuggestionAction: (id: string) => SuggestionAction | null;
  canUndoSuggestion: (id: string) => boolean;
  canRedoSuggestion: (id: string) => boolean;
  clearSuggestionHistory: (id: string) => void;

  // ✅ NEW: Preview mode actions for edit history
  setPreviewMode: (id: string, previewContent: string, editId: number) => void;
  clearPreviewMode: (id: string) => void;

  // ✅ NEW: Diff highlighting mode actions
  setDiffMode: (id: string, oldContent: string, newContent: string) => void;
  clearDiffMode: (id: string) => void;
}

// ======================
// Store Implementation
// ======================
export const useWorknoteEditStore = create<WorknoteEditStore>()(
  devtools(
    (set, get) => ({
      // Initial state
      worknotes: {},
      ui: {
        selectedWorknoteId: null,
        isWorknotesSidebarOpen: false,
        isGenerating: false,
        lastCreatedWorknoteId: null,
        isAnyWorknoteEditing: false,
        editingWorknoteId: null,
        processedMessageIds: new Set<string>(),
        lastCreatedWorknote: null,
      },

      // Content management actions
      initializeWorknote: (
        id: string,
        initialContent: string,
        versionId = 1,
        initialTitle?: string, // ✅ Make title optional
        editHistory: EditHistoryEntry[] = [], // Add edit history parameter
      ) => {
        set(
          (state) => {
            const existing = state.worknotes[id];
            // ✅ Preserve existing title if no new title provided
            const title =
              initialTitle || existing?.title || 'Untitled Work Note';

            return {
              worknotes: {
                ...state.worknotes,
                [id]: {
                  content: initialContent,
                  title, // ✅ Use preserved or new title
                  hasChanges: false,
                  lastSavedVersionId: versionId,
                  lastSavedContent: initialContent,
                  lastSavedTitle: title, // ✅ Use preserved or new title
                  isLoading: false,
                  currentVersionNumber: versionId,
                  userSelectedVersion: false, // ✅ Reset to false on initialize
                  isStreaming: false,
                  streamingContent: '',
                  documentBlocks: [],
                  isBotTyping: false,
                  hasBeenStreamed: existing?.hasBeenStreamed || false, // ✅ Preserve streaming state
                  editHistory, // Initialize with edit history from API
                  smartSuggestions: [], // Initialize empty smart suggestions
                  isShowingSuggestions: false, // Initialize not showing suggestions
                  isLoadingSmartSuggestions: false, // Initialize not loading
                  suggestionActionHistory: [], // ✅ Initialize empty suggestion action history
                  suggestionHistoryIndex: -1, // ✅ Initialize at -1 (no actions)
                  // ✅ Initialize preview mode
                  previewContent: null,
                  isPreviewMode: false,
                  previewEditId: null,
                  // ✅ Initialize diff mode
                  isShowingDiff: false,
                  diffOldContent: null,
                  diffNewContent: null,
                },
              },
            };
          },
          false,
          'initializeWorknote',
        );
      },

      setContent: (id: string, content: string) => {
        set(
          (state) => {
            const current = state.worknotes[id];
            if (!current) {
              return {
                worknotes: {
                  ...state.worknotes,
                  [id]: {
                    content,
                    title: 'Untitled Work Note', // ✅ Add title
                    hasChanges: true,
                    lastSavedVersionId: 1,
                    lastSavedContent: '',
                    lastSavedTitle: 'Untitled Work Note', // ✅ Add last saved title
                    isLoading: false,
                    currentVersionNumber: 1,
                    userSelectedVersion: false, // ✅ Initialize as false
                    isStreaming: false,
                    streamingContent: '',
                    documentBlocks: [],
                    isBotTyping: false,
                    hasBeenStreamed: false, // ✅ Initialize as not streamed
                    editHistory: [], // Initialize empty edit history for new content
                    smartSuggestions: [], // Initialize empty smart suggestions
                    isShowingSuggestions: false, // Initialize not showing suggestions
                    isLoadingSmartSuggestions: false, // Initialize not loading
                    suggestionActionHistory: [], // ✅ Initialize empty suggestion action history
                    suggestionHistoryIndex: -1, // ✅ Initialize at -1 (no actions)
                    // ✅ Initialize preview mode
                    previewContent: null,
                    isPreviewMode: false,
                    previewEditId: null,
                    // ✅ Initialize diff mode
                    isShowingDiff: false,
                    diffOldContent: null,
                    diffNewContent: null,
                  },
                },
              };
            }

            if (current.content === content) return state;

            return {
              worknotes: {
                ...state.worknotes,
                [id]: {
                  ...current,
                  content,
                  hasChanges:
                    content.trim() !== current.lastSavedContent.trim(),
                },
              },
            };
          },
          false,
          'setContent',
        );
      },

      markSaved: (id: string, versionId: number, content: string) => {
        set(
          (state) => ({
            worknotes: {
              ...state.worknotes,
              [id]: {
                ...state.worknotes[id],
                hasChanges: false,
                lastSavedVersionId: versionId,
                lastSavedContent: content,
                isLoading: false,
              },
            },
          }),
          false,
          'markSaved',
        );
      },

      setLoading: (id: string, loading: boolean) => {
        set(
          (state) => {
            if (!state.worknotes[id]) return state;

            return {
              worknotes: {
                ...state.worknotes,
                [id]: {
                  ...state.worknotes[id],
                  isLoading: loading,
                },
              },
            };
          },
          false,
          'setLoading',
        );
      },

      resetChanges: (id: string) => {
        set(
          (state) => {
            const current = state.worknotes[id];
            if (!current) return state;

            return {
              worknotes: {
                ...state.worknotes,
                [id]: {
                  ...current,
                  content: current.lastSavedContent,
                  hasChanges: false,
                },
              },
            };
          },
          false,
          'resetChanges',
        );
      },

      clearWorknote: (id: string) => {
        set(
          (state) => {
            const { [id]: removed, ...remaining } = state.worknotes;
            return { worknotes: remaining };
          },
          false,
          'clearWorknote',
        );
      },

      selectVersion: (id: string, versionNumber: number, content: string) => {
        set(
          (state) => {
            if (!state.worknotes[id]) return state;

            const current = state.worknotes[id];

            return {
              worknotes: {
                ...state.worknotes,
                [id]: {
                  ...current,
                  currentVersionNumber: versionNumber,
                  content,
                  hasChanges: content !== current.lastSavedContent, // only compare vs last saved
                  // DO NOT touch lastSavedVersionId or lastSavedContent
                },
              },
            };
          },
          false,
          'selectVersion',
        );
      },

      setUserSelectedVersion: (id: string, value: boolean) => {
        set(
          (state) => {
            if (!state.worknotes[id]) return state;

            return {
              worknotes: {
                ...state.worknotes,
                [id]: {
                  ...state.worknotes[id],
                  userSelectedVersion: value,
                },
              },
            };
          },
          false,
          'setUserSelectedVersion',
        );
      },

      // Streaming content actions
      startStreaming: (id: string) => {
        set(
          (state) => {
            const current = state.worknotes[id];
            if (!current) {
              // Initialize if not exists
              return {
                worknotes: {
                  ...state.worknotes,
                  [id]: {
                    content: '',
                    title: 'Untitled Work Note', // ✅ Add title
                    hasChanges: false,
                    lastSavedVersionId: 1,
                    lastSavedContent: '',
                    lastSavedTitle: 'Untitled Work Note', // ✅ Add last saved title
                    isLoading: false,
                    currentVersionNumber: 1,
                    userSelectedVersion: false, // ✅ Initialize as false
                    isStreaming: true,
                    streamingContent: '',
                    documentBlocks: [],
                    isBotTyping: false,
                    hasBeenStreamed: false, // ✅ Initialize as not streamed
                    editHistory: [], // Initialize empty edit history
                    smartSuggestions: [], // Initialize empty smart suggestions
                    isShowingSuggestions: false, // Initialize not showing suggestions
                    isLoadingSmartSuggestions: false, // Initialize not loading
                    suggestionActionHistory: [], // ✅ Initialize empty suggestion action history
                    suggestionHistoryIndex: -1, // ✅ Initialize at -1 (no actions)
                    // ✅ Initialize preview mode
                    previewContent: null,
                    isPreviewMode: false,
                    previewEditId: null,
                    // ✅ Initialize diff mode
                    isShowingDiff: false,
                    diffOldContent: null,
                    diffNewContent: null,
                  },
                },
              };
            }

            return {
              worknotes: {
                ...state.worknotes,
                [id]: {
                  ...current,
                  isStreaming: true,
                  streamingContent: '',
                  content: '', // Reset content when starting new stream
                },
              },
            };
          },
          false,
          'startStreaming',
        );
      },

      appendStreamingContent: (id: string, chunk: string) => {
        set(
          (state) => {
            const current = state.worknotes[id];
            if (!current) return state;

            const newStreamingContent = current.streamingContent + chunk;

            return {
              worknotes: {
                ...state.worknotes,
                [id]: {
                  ...current,
                  streamingContent: newStreamingContent,
                  content: newStreamingContent, // Update content with streaming content
                },
              },
            };
          },
          false,
          'appendStreamingContent',
        );
      },

      stopStreaming: (id: string, finalContent?: string) => {
        set(
          (state) => {
            const current = state.worknotes[id];
            if (!current) return state;

            const contentToUse = finalContent || current.streamingContent;

            return {
              worknotes: {
                ...state.worknotes,
                [id]: {
                  ...current,
                  isStreaming: false,
                  streamingContent: '',
                  content: contentToUse,
                  hasChanges:
                    contentToUse.trim() !== current.lastSavedContent.trim(),
                },
              },
            };
          },
          false,
          'stopStreaming',
        );
      },

      // Document blocks actions
      setDocumentBlocks: (
        id: string,
        blocks: DocumentBlock[],
        isBotTyping: boolean,
      ) => {
        set(
          (state) => {
            const current = state.worknotes[id];
            if (!current) {
              // Initialize worknote if it doesn't exist
              return {
                worknotes: {
                  ...state.worknotes,
                  [id]: {
                    content: '',
                    title: 'Untitled Work Note', // ✅ Add title
                    hasChanges: false,
                    lastSavedVersionId: 1,
                    lastSavedContent: '',
                    lastSavedTitle: 'Untitled Work Note', // ✅ Add last saved title
                    isLoading: false,
                    currentVersionNumber: 1,
                    userSelectedVersion: false, // ✅ Initialize as false
                    isStreaming: false,
                    streamingContent: '',
                    documentBlocks: blocks,
                    isBotTyping,
                    hasBeenStreamed: false, // ✅ Initialize as not streamed
                    editHistory: [], // Initialize empty edit history
                    smartSuggestions: [], // Initialize empty smart suggestions
                    isShowingSuggestions: false, // Initialize not showing suggestions
                    isLoadingSmartSuggestions: false, // Initialize not loading
                    suggestionActionHistory: [], // ✅ Initialize empty suggestion action history
                    suggestionHistoryIndex: -1, // ✅ Initialize at -1 (no actions)
                    // ✅ Initialize preview mode
                    previewContent: null,
                    isPreviewMode: false,
                    previewEditId: null,
                    // ✅ Initialize diff mode
                    isShowingDiff: false,
                    diffOldContent: null,
                    diffNewContent: null,
                  },
                },
              };
            }

            return {
              worknotes: {
                ...state.worknotes,
                [id]: {
                  ...current,
                  documentBlocks: blocks,
                  isBotTyping,
                },
              },
            };
          },
          false,
          'setDocumentBlocks',
        );
      },

      clearDocumentBlocks: (id: string) => {
        set(
          (state) => {
            const current = state.worknotes[id];
            if (!current) return state;

            return {
              worknotes: {
                ...state.worknotes,
                [id]: {
                  ...current,
                  documentBlocks: [],
                  isBotTyping: false,
                },
              },
            };
          },
          false,
          'clearDocumentBlocks',
        );
      },

      // ✅ Mark worknote as streamed (persisted in store)
      markAsStreamed: (id: string) => {
        set(
          (state) => {
            const current = state.worknotes[id];
            if (!current) return state;

            return {
              worknotes: {
                ...state.worknotes,
                [id]: {
                  ...current,
                  hasBeenStreamed: true,
                },
              },
            };
          },
          false,
          'markAsStreamed',
        );
      },

      // Cleanup actions
      clearWorknoteState: (worknoteId?: string) => {
        set(
          (state) => {
            if (!worknoteId) {
              // Clear UI state only
              return {
                ui: {
                  ...state.ui,
                  selectedWorknoteId: null,
                  isWorknotesSidebarOpen: false,
                  isGenerating: false,
                  lastCreatedWorknoteId: null,
                  isAnyWorknoteEditing: false,
                  editingWorknoteId: null,
                  lastCreatedWorknote: null,
                },
              };
            }

            // Clear specific worknote state
            const newWorknotes = { ...state.worknotes };
            delete newWorknotes[worknoteId];

            return {
              worknotes: newWorknotes,
              ui: {
                ...state.ui,
                selectedWorknoteId:
                  state.ui.selectedWorknoteId === worknoteId
                    ? null
                    : state.ui.selectedWorknoteId,
                isWorknotesSidebarOpen:
                  state.ui.selectedWorknoteId === worknoteId
                    ? false
                    : state.ui.isWorknotesSidebarOpen,
              },
            };
          },
          false,
          'clearWorknoteState',
        );
      },

      clearAllWorknoteStates: () => {
        set(
          () => ({
            worknotes: {},
            ui: {
              selectedWorknoteId: null,
              isWorknotesSidebarOpen: false,
              isGenerating: false,
              lastCreatedWorknoteId: null,
              isAnyWorknoteEditing: false,
              editingWorknoteId: null,
              processedMessageIds: new Set(),
              lastCreatedWorknote: null,
            },
          }),
          false,
          'clearAllWorknoteStates',
        );
      },

      // UI state actions
      selectWorknote: (id: string | null) => {
        set(
          (state) => ({
            ui: {
              ...state.ui,
              selectedWorknoteId: id,
              isWorknotesSidebarOpen: !!id, // Auto-open sidebar when selecting
            },
          }),
          false,
          'selectWorknote',
        );
      },

      openWorknotesSidebar: () => {
        set(
          (state) => ({
            ui: {
              ...state.ui,
              isWorknotesSidebarOpen: true,
            },
          }),
          false,
          'openWorknotesSidebar',
        );
      },

      closeWorknotesSidebar: () => {
        set(
          (state) => ({
            ui: {
              ...state.ui,
              isWorknotesSidebarOpen: false,
              selectedWorknoteId: null, // Clear selection when closing
            },
          }),
          false,
          'closeWorknotesSidebar',
        );
      },

      setGenerating: (generating: boolean) => {
        set(
          (state) => ({
            ui: {
              ...state.ui,
              isGenerating: generating,
            },
          }),
          false,
          'setGenerating',
        );
      },

      setLastCreatedWorknote: (id: string | null) => {
        set(
          (state) => {
            if (state.ui.lastCreatedWorknoteId === id) return state;
            return {
              ui: {
                ...state.ui,
                lastCreatedWorknoteId: id,
              },
            };
          },
          false,
          'setLastCreatedWorknote',
        );
      },

      setWorknoteEditing: (id: string | null, isEditing: boolean) => {
        set(
          (state) => ({
            ui: {
              ...state.ui,
              isAnyWorknoteEditing: isEditing,
              editingWorknoteId: isEditing ? id : null,
            },
          }),
          false,
          'setWorknoteEditing',
        );
      },

      // New actions for message tracking and worknote creation
      addProcessedMessageId: (messageId: string) => {
        set(
          (state) => ({
            ui: {
              ...state.ui,
              processedMessageIds: new Set([
                ...state.ui.processedMessageIds,
                messageId,
              ]),
            },
          }),
          false,
          'addProcessedMessageId',
        );
      },

      isMessageProcessed: (messageId: string) => {
        return get().ui.processedMessageIds.has(messageId);
      },

      setLastCreatedWorknoteData: (
        worknote: { _id: string; title: string; content: string } | null,
      ) => {
        set(
          (state) => {
            if (
              !worknote ||
              // eslint-disable-next-line no-underscore-dangle
              state.ui.lastCreatedWorknote?._id === worknote._id
            ) {
              return state; // no update if same _id
            }
            return {
              ui: {
                ...state.ui,
                lastCreatedWorknote: worknote,
              },
            };
          },
          false,
          'setLastCreatedWorknoteData',
        );
      },

      clearProcessedMessages: () => {
        set(
          (state) => ({
            ui: {
              ...state.ui,
              processedMessageIds: new Set<string>(),
            },
          }),
          false,
          'clearProcessedMessages',
        );
      },

      // Getters
      getWorknoteState: (id: string) => {
        return get().worknotes[id] || null;
      },

      hasUnsavedChanges: (id: string) => {
        const state = get().worknotes[id];
        return state ? state.hasChanges : false;
      },

      getSelectedWorknoteId: () => {
        return get().ui.selectedWorknoteId;
      },

      isWorknoteSelected: (id: string) => {
        return get().ui.selectedWorknoteId === id;
      },

      // ✅ Title management actions
      setTitle: (id: string, title: string) => {
        set(
          (state) => ({
            worknotes: {
              ...state.worknotes,
              [id]: {
                ...state.worknotes[id],
                title,
                hasChanges: true,
              },
            },
          }),
          false,
          'setTitle',
        );
      },

      markTitleSaved: (id: string, title: string) => {
        set(
          (state) => ({
            worknotes: {
              ...state.worknotes,
              [id]: {
                ...state.worknotes[id],
                title,
                lastSavedTitle: title,
                hasChanges: false,
              },
            },
          }),
          false,
          'markTitleSaved',
        );
      },

      getTitle: (id: string) => {
        const state = get();
        return state.worknotes[id]?.title || null;
      },

      // NEW: Edit history actions
      addEditHistoryEntry: (
        id: string,
        entry: Omit<EditHistoryEntry, 'edit_id' | 'timestamp' | 'edited_by'>,
      ) => {
        set(
          (state) => {
            const current = state.worknotes[id];
            if (!current) return state;

            const newEntry: EditHistoryEntry = {
              edit_id: Date.now(), // Simple ID generation
              timestamp: new Date().toISOString(),
              edited_by: 'current-user', // You might want to get this from auth context
              ...entry,
            };

            return {
              worknotes: {
                ...state.worknotes,
                [id]: {
                  ...current,
                  editHistory: [...current.editHistory, newEntry],
                },
              },
            };
          },
          false,
          'addEditHistoryEntry',
        );
      },

      getEditHistory: (id: string) => {
        return get().worknotes[id]?.editHistory || [];
      },

      setEditHistory: (id: string, editHistory: EditHistoryEntry[]) => {
        set(
          (state) => {
            const current = state.worknotes[id];
            if (!current) return state;

            return {
              worknotes: {
                ...state.worknotes,
                [id]: {
                  ...current,
                  editHistory,
                },
              },
            };
          },
          false,
          'setEditHistory',
        );
      },

      restoreToEditHistoryEntry: (id: string, editId: number) => {
        set(
          (state) => {
            const current = state.worknotes[id];
            if (!current) return state;

            const targetEntry = current.editHistory.find(
              (entry) => entry.edit_id === editId,
            );
            if (!targetEntry || !targetEntry.previous_content) return state;

            // Restore content to the previous state
            const newContent = targetEntry.previous_content;

            // Add restoration entry to history
            // const restorationEntry: EditHistoryEntry = {
            //   edit_id: Date.now(),
            //   timestamp: new Date().toISOString(),
            //   type: 'content_update',
            //   edited_by: 'current-user',
            //   summary: `Restored to edit from ${new Date(targetEntry.timestamp).toLocaleString()}`,
            //   previous_content: current.content,
            //   new_content: newContent,
            // };

            return {
              worknotes: {
                ...state.worknotes,
                [id]: {
                  ...current,
                  content: newContent,
                  hasChanges: true,
                  editHistory: [...current.editHistory],
                },
              },
            };
          },
          false,
          'restoreToEditHistoryEntry',
        );
      },

      clearEditHistory: (id: string) => {
        set(
          (state) => {
            const current = state.worknotes[id];
            if (!current) return state;

            return {
              worknotes: {
                ...state.worknotes,
                [id]: {
                  ...current,
                  editHistory: [],
                },
              },
            };
          },
          false,
          'clearEditHistory',
        );
      },

      // NEW: Smart suggestions actions
      setSmartSuggestions: (id: string, suggestions: SmartSuggestion[]) => {
        set(
          (state) => {
            const current = state.worknotes[id];
            if (!current) return state;

            return {
              worknotes: {
                ...state.worknotes,
                [id]: {
                  ...current,
                  smartSuggestions: suggestions,
                },
              },
            };
          },
          false,
          'setSmartSuggestions',
        );
      },

      showSuggestions: (id: string) => {
        set(
          (state) => {
            const current = state.worknotes[id];
            if (!current) return state;

            return {
              worknotes: {
                ...state.worknotes,
                [id]: {
                  ...current,
                  isShowingSuggestions: true,
                },
              },
            };
          },
          false,
          'showSuggestions',
        );
      },

      hideSuggestions: (id: string) => {
        set(
          (state) => {
            const current = state.worknotes[id];
            if (!current) return state;

            return {
              worknotes: {
                ...state.worknotes,
                [id]: {
                  ...current,
                  isShowingSuggestions: false,
                },
              },
            };
          },
          false,
          'hideSuggestions',
        );
      },

      acceptSuggestion: (id: string, suggestionId: number) => {
        const state = get();
        const current = state.worknotes[id];
        if (!current) return;

        const suggestion = current.smartSuggestions.find(
          (s) => s.id === suggestionId,
        );
        if (!suggestion) return;

        // ✅ Record the action BEFORE applying it
        const action: SuggestionAction = {
          id: `${Date.now()}-${suggestionId}`,
          suggestionId,
          suggestion,
          action: 'accept',
          previousContent: current.content,
          timestamp: Date.now(),
        };

        get().recordSuggestionAction(id, action);

        set(
          (stateToUpdate) => {
            const currentState = stateToUpdate.worknotes[id];
            if (!currentState) return stateToUpdate;

            let newContent = currentState.content;
            let wasReplaced = false;

            if (suggestion.change_type === 'delete') {
              // remove the original_text from content
              if (suggestion.original_text) {
                const beforeLength = newContent.length;
                newContent = newContent.replace(suggestion.original_text, '');
                wasReplaced = newContent.length !== beforeLength;

                // fallback: try with normalized whitespace
                if (!wasReplaced) {
                  const normalizedOriginal = suggestion.original_text
                    .replace(/\s+/g, ' ')
                    .trim();
                  const normalizedContent = newContent.replace(/\s+/g, ' ');
                  if (normalizedContent.includes(normalizedOriginal)) {
                    newContent = normalizedContent.replace(
                      normalizedOriginal,
                      '',
                    );
                    newContent = newContent.replace(/\s+/g, ' ').trim();
                    wasReplaced = true;
                  }
                }
              }
            } else if (suggestion.change_type === 'replace') {
              // replace original_text with suggested_text
              if (suggestion.original_text) {
                const beforeLength = newContent.length;
                newContent = newContent.replace(
                  suggestion.original_text,
                  suggestion.suggested_text,
                );
                wasReplaced =
                  newContent.length !== beforeLength ||
                  newContent !== current.content;

                // fallback: try with normalized whitespace
                if (!wasReplaced) {
                  const normalizedOriginal = suggestion.original_text
                    .replace(/\s+/g, ' ')
                    .trim();
                  const normalizedSuggested = suggestion.suggested_text
                    .replace(/\s+/g, ' ')
                    .trim();

                  if (newContent.includes(normalizedOriginal)) {
                    newContent = newContent.replace(
                      normalizedOriginal,
                      normalizedSuggested,
                    );
                    wasReplaced = true;
                  } else {
                    // try to find similar text using positions as guide
                    const startPos = suggestion.start_position;
                    const endPos = suggestion.end_position;

                    if (
                      startPos !== undefined &&
                      endPos !== undefined &&
                      startPos >= 0 &&
                      endPos <= newContent.length
                    ) {
                      const textAtPosition = newContent.substring(
                        startPos,
                        endPos,
                      );

                      // check if the text at position is similar to original_text
                      const normalizedPositionText = textAtPosition
                        .replace(/\s+/g, ' ')
                        .trim();

                      if (normalizedPositionText === normalizedOriginal) {
                        const before = newContent.substring(0, startPos);
                        const after = newContent.substring(endPos);
                        newContent = `${before}${suggestion.suggested_text}${after}`;
                        wasReplaced = true;
                      }
                    }
                  }
                }
              }
            } else if (
              suggestion.change_type === 'insert' &&
              suggestion.inserted_text &&
              suggestion.original_text
            ) {
              // replace original_text with suggested_text
              const beforeLength = newContent.length;
              newContent = newContent.replace(
                suggestion.original_text,
                suggestion.suggested_text,
              );
              wasReplaced = newContent.length !== beforeLength;

              // fallback
              if (!wasReplaced) {
                const normalizedOriginal = suggestion.original_text
                  .replace(/\s+/g, ' ')
                  .trim();
                if (newContent.includes(normalizedOriginal)) {
                  newContent = newContent.replace(
                    normalizedOriginal,
                    suggestion.suggested_text,
                  );
                  wasReplaced = true;
                }
              }
            }

            // Remove the accepted suggestion
            const updatedSuggestions = currentState.smartSuggestions.filter(
              (s) => s.id !== suggestionId,
            );

            return {
              worknotes: {
                ...stateToUpdate.worknotes,
                [id]: {
                  ...currentState,
                  content: newContent,
                  smartSuggestions: updatedSuggestions,
                  hasChanges:
                    newContent.trim() !== currentState.lastSavedContent.trim(),
                },
              },
            };
          },
          false,
          'acceptSuggestion',
        );
      },

      rejectSuggestion: (id: string, suggestionId: number) => {
        const state = get();
        const current = state.worknotes[id];
        if (!current) return;

        const suggestion = current.smartSuggestions.find(
          (s) => s.id === suggestionId,
        );
        if (!suggestion) return;

        // ✅ Record the action BEFORE applying it
        const action: SuggestionAction = {
          id: `${Date.now()}-${suggestionId}`,
          suggestionId,
          suggestion,
          action: 'reject',
          previousContent: current.content,
          timestamp: Date.now(),
        };

        get().recordSuggestionAction(id, action);

        set(
          (stateToUpdate) => {
            const currentState = stateToUpdate.worknotes[id];
            if (!currentState) return stateToUpdate;

            // Remove the rejected suggestion
            const updatedSuggestions = currentState.smartSuggestions.filter(
              (s) => s.id !== suggestionId,
            );

            return {
              worknotes: {
                ...stateToUpdate.worknotes,
                [id]: {
                  ...currentState,
                  smartSuggestions: updatedSuggestions,
                },
              },
            };
          },
          false,
          'rejectSuggestion',
        );
      },

      clearSuggestions: (id: string) => {
        set(
          (state) => {
            const current = state.worknotes[id];
            if (!current) return state;

            return {
              worknotes: {
                ...state.worknotes,
                [id]: {
                  ...current,
                  smartSuggestions: [],
                  isShowingSuggestions: false,
                  isLoadingSmartSuggestions: false,
                },
              },
            };
          },
          false,
          'clearSuggestions',
        );
      },

      setLoadingSmartSuggestions: (id: string, loading: boolean) => {
        set(
          (state) => {
            const current = state.worknotes[id];
            if (!current) return state;

            return {
              worknotes: {
                ...state.worknotes,
                [id]: {
                  ...current,
                  isLoadingSmartSuggestions: loading,
                },
              },
            };
          },
          false,
          'setLoadingSmartSuggestions',
        );
      },

      // ✅ NEW: Suggestion history management for undo/redo
      recordSuggestionAction: (id: string, action: SuggestionAction) => {
        set(
          (state) => {
            const current = state.worknotes[id];
            if (!current) return state;

            // Remove any actions after current index (standard undo/redo pattern)
            const newHistory = current.suggestionActionHistory.slice(
              0,
              current.suggestionHistoryIndex + 1,
            );

            return {
              worknotes: {
                ...state.worknotes,
                [id]: {
                  ...current,
                  suggestionActionHistory: [...newHistory, action],
                  suggestionHistoryIndex: newHistory.length,
                },
              },
            };
          },
          false,
          'recordSuggestionAction',
        );
      },

      undoSuggestionAction: (id: string) => {
        const state = get();
        const current = state.worknotes[id];
        if (!current) return null;

        const { suggestionHistoryIndex, suggestionActionHistory } = current;

        if (suggestionHistoryIndex < 0) return null;

        const actionToUndo = suggestionActionHistory[suggestionHistoryIndex];

        set(
          (prevState) => {
            const prev = prevState.worknotes[id];
            if (!prev) return prevState;

            return {
              worknotes: {
                ...prevState.worknotes,
                [id]: {
                  ...prev,
                  // ✅ Restore the previous content (before the suggestion was applied)
                  content: actionToUndo.previousContent,
                  // ✅ Re-add the suggestion to the smartSuggestions array
                  // This will trigger useApplySmartSuggestions to re-apply the styling
                  smartSuggestions: [
                    ...prev.smartSuggestions,
                    actionToUndo.suggestion,
                  ],
                  suggestionHistoryIndex: suggestionHistoryIndex - 1,
                  hasChanges:
                    actionToUndo.previousContent.trim() !==
                    prev.lastSavedContent.trim(),
                },
              },
            };
          },
          false,
          'undoSuggestionAction',
        );

        return actionToUndo;
      },

      redoSuggestionAction: (id: string) => {
        const state = get();
        const current = state.worknotes[id];
        if (!current) return null;

        const { suggestionHistoryIndex, suggestionActionHistory } = current;

        if (suggestionHistoryIndex >= suggestionActionHistory.length - 1)
          return null;

        const actionToRedo =
          suggestionActionHistory[suggestionHistoryIndex + 1];

        set(
          (prevState) => {
            const prev = prevState.worknotes[id];
            if (!prev) return prevState;

            const { suggestion } = actionToRedo;

            // ✅ Re-apply the suggestion change to the content
            let newContent = prev.content;

            if (actionToRedo.action === 'accept') {
              // Re-apply the accepted suggestion
              if (suggestion.change_type === 'delete') {
                newContent = newContent.replace(
                  suggestion.original_text || '',
                  '',
                );
              } else if (suggestion.change_type === 'replace') {
                newContent = newContent.replace(
                  suggestion.original_text || '',
                  suggestion.suggested_text || '',
                );
              } else if (suggestion.change_type === 'insert') {
                newContent = newContent.replace(
                  suggestion.original_text || '',
                  suggestion.suggested_text || '',
                );
              }
            }

            return {
              worknotes: {
                ...prevState.worknotes,
                [id]: {
                  ...prev,
                  content: newContent,
                  smartSuggestions: prev.smartSuggestions.filter(
                    (s) => s.id !== suggestion.id,
                  ),
                  suggestionHistoryIndex: suggestionHistoryIndex + 1,
                  hasChanges:
                    newContent.trim() !== prev.lastSavedContent.trim(),
                },
              },
            };
          },
          false,
          'redoSuggestionAction',
        );

        return actionToRedo;
      },

      canUndoSuggestion: (id: string) => {
        const current = get().worknotes[id];
        return current && current.suggestionHistoryIndex >= 0;
      },

      canRedoSuggestion: (id: string) => {
        const current = get().worknotes[id];
        return (
          current &&
          current.suggestionHistoryIndex <
            current.suggestionActionHistory.length - 1
        );
      },

      clearSuggestionHistory: (id: string) => {
        set(
          (state) => {
            const current = state.worknotes[id];
            if (!current) return state;

            return {
              worknotes: {
                ...state.worknotes,
                [id]: {
                  ...current,
                  suggestionActionHistory: [],
                  suggestionHistoryIndex: -1,
                },
              },
            };
          },
          false,
          'clearSuggestionHistory',
        );
      },

      // ✅ NEW: Preview mode actions
      setPreviewMode: (id: string, previewContent: string, editId: number) => {
        set(
          (state) => {
            const current = state.worknotes[id];
            if (!current) return state;

            return {
              worknotes: {
                ...state.worknotes,
                [id]: {
                  ...current,
                  previewContent,
                  isPreviewMode: true,
                  previewEditId: editId,
                },
              },
            };
          },
          false,
          'setPreviewMode',
        );
      },

      clearPreviewMode: (id: string) => {
        set(
          (state) => {
            const current = state.worknotes[id];
            if (!current) return state;

            return {
              worknotes: {
                ...state.worknotes,
                [id]: {
                  ...current,
                  previewContent: null,
                  isPreviewMode: false,
                  previewEditId: null,
                  // Also clear diff mode when exiting preview
                  isShowingDiff: false,
                  diffOldContent: null,
                  diffNewContent: null,
                },
              },
            };
          },
          false,
          'clearPreviewMode',
        );
      },

      // ✅ NEW: Diff highlighting mode actions
      setDiffMode: (id: string, oldContent: string, newContent: string) => {
        set(
          (state) => {
            const current = state.worknotes[id];
            if (!current) return state;

            return {
              worknotes: {
                ...state.worknotes,
                [id]: {
                  ...current,
                  isShowingDiff: true,
                  diffOldContent: oldContent,
                  diffNewContent: newContent,
                },
              },
            };
          },
          false,
          'setDiffMode',
        );
      },

      clearDiffMode: (id: string) => {
        set(
          (state) => {
            const current = state.worknotes[id];
            if (!current) return state;

            return {
              worknotes: {
                ...state.worknotes,
                [id]: {
                  ...current,
                  isShowingDiff: false,
                  diffOldContent: null,
                  diffNewContent: null,
                },
              },
            };
          },
          false,
          'clearDiffMode',
        );
      },
    }),
    {
      name: 'worknote-edit-store',
    },
  ),
);

// ======================
// Utility Hooks
// ======================

// Hook to get specific worknote state
export const useWorknoteEditState = (id: string) => {
  const worknoteState = useWorknoteEditStore((state) => state.worknotes[id]);
  const actions = useWorknoteEditStore((state) => ({
    initializeWorknote: state.initializeWorknote,
    setContent: state.setContent,
    markSaved: state.markSaved,
    setLoading: state.setLoading,
    resetChanges: state.resetChanges,
    clearWorknote: state.clearWorknote,
    selectVersion: state.selectVersion,
    // Streaming actions
    startStreaming: state.startStreaming,
    appendStreamingContent: state.appendStreamingContent,
    stopStreaming: state.stopStreaming,
    // Document blocks actions
    setDocumentBlocks: state.setDocumentBlocks,
    clearDocumentBlocks: state.clearDocumentBlocks,
    markAsStreamed: state.markAsStreamed,
    // Cleanup actions
    clearWorknoteState: state.clearWorknoteState,
    clearAllWorknoteStates: state.clearAllWorknoteStates,
    // Edit history actions
    addEditHistoryEntry: state.addEditHistoryEntry,
    getEditHistory: state.getEditHistory,
    setEditHistory: state.setEditHistory,
    restoreToEditHistoryEntry: state.restoreToEditHistoryEntry,
    clearEditHistory: state.clearEditHistory,
    // Smart suggestions actions
    setSmartSuggestions: state.setSmartSuggestions,
    showSuggestions: state.showSuggestions,
    hideSuggestions: state.hideSuggestions,
    acceptSuggestion: state.acceptSuggestion,
    rejectSuggestion: state.rejectSuggestion,
    clearSuggestions: state.clearSuggestions,
    setLoadingSmartSuggestions: state.setLoadingSmartSuggestions,
    // Suggestion history actions
    recordSuggestionAction: state.recordSuggestionAction,
    undoSuggestionAction: state.undoSuggestionAction,
    redoSuggestionAction: state.redoSuggestionAction,
    canUndoSuggestion: state.canUndoSuggestion,
    canRedoSuggestion: state.canRedoSuggestion,
    clearSuggestionHistory: state.clearSuggestionHistory,
  }));

  return {
    ...worknoteState,
    ...actions,
  };
};

// Hook for UI state
export const useWorknoteUI = () => {
  const ui = useWorknoteEditStore((state) => state.ui);
  const actions = useWorknoteEditStore((state) => ({
    selectWorknote: state.selectWorknote,
    openWorknotesSidebar: state.openWorknotesSidebar,
    closeWorknotesSidebar: state.closeWorknotesSidebar,
    setGenerating: state.setGenerating,
    setLastCreatedWorknote: state.setLastCreatedWorknote,
    setWorknoteEditing: state.setWorknoteEditing,
    getSelectedWorknoteId: state.getSelectedWorknoteId,
    isWorknoteSelected: state.isWorknoteSelected,
    // New actions for message tracking
    addProcessedMessageId: state.addProcessedMessageId,
    isMessageProcessed: state.isMessageProcessed,
    setLastCreatedWorknoteData: state.setLastCreatedWorknoteData,
    clearProcessedMessages: state.clearProcessedMessages,
    // Cleanup actions
    clearWorknoteState: state.clearWorknoteState,
    clearAllWorknoteStates: state.clearAllWorknoteStates,
  }));

  return {
    ...ui,
    ...actions,
  };
};

// Hook to check if any worknote has unsaved changes
export const useHasUnsavedChanges = () => {
  return useWorknoteEditStore((state) =>
    Object.values(state.worknotes).some((worknote) => worknote.hasChanges),
  );
};
