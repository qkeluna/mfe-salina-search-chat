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

export interface WorknoteEditState {
  content: string;
  hasChanges: boolean;
  lastSavedVersionId: number;
  lastSavedContent: string;
  isLoading: boolean;
  currentVersionNumber: number; // Track which version is currently being viewed
  isStreaming: boolean; // Track if content is currently streaming
  streamingContent: string; // Separate streaming content that gets appended
  documentBlocks: DocumentBlock[]; // Document blocks from BotChat
  isBotTyping: boolean; // Track if bot is currently typing
}

export interface WorknoteUIState {
  selectedWorknoteId: string | null;
  isWorknotesSidebarOpen: boolean;
  isGenerating: boolean;
  lastCreatedWorknoteId: string | null;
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
  ) => void;
  setContent: (id: string, content: string) => void;
  markSaved: (id: string, versionId: number, content: string) => void;
  setLoading: (id: string, loading: boolean) => void;
  resetChanges: (id: string) => void;
  clearWorknote: (id: string) => void;
  selectVersion: (id: string, versionNumber: number, content: string) => void;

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

  // Cleanup actions
  clearWorknoteState: (worknoteId?: string) => void;
  clearAllWorknoteStates: () => void;

  // UI state actions
  selectWorknote: (id: string | null) => void;
  openWorknotesSidebar: () => void;
  closeWorknotesSidebar: () => void;
  setGenerating: (generating: boolean) => void;
  setLastCreatedWorknote: (id: string | null) => void;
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
        processedMessageIds: new Set<string>(),
        lastCreatedWorknote: null,
      },

      // Content management actions
      initializeWorknote: (
        id: string,
        initialContent: string,
        versionId = 1,
      ) => {
        set(
          (state) => ({
            worknotes: {
              ...state.worknotes,
              [id]: {
                content: initialContent,
                hasChanges: false,
                lastSavedVersionId: versionId,
                lastSavedContent: initialContent,
                isLoading: false,
                currentVersionNumber: versionId,
                isStreaming: false,
                streamingContent: '',
                documentBlocks: [],
                isBotTyping: false,
              },
            },
          }),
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
                    hasChanges: true,
                    lastSavedVersionId: 1,
                    lastSavedContent: '',
                    isLoading: false,
                    currentVersionNumber: 1,
                    isStreaming: false,
                    streamingContent: '',
                    documentBlocks: [],
                    isBotTyping: false,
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
                    hasChanges: false,
                    lastSavedVersionId: 1,
                    lastSavedContent: '',
                    isLoading: false,
                    currentVersionNumber: 1,
                    isStreaming: true,
                    streamingContent: '',
                    documentBlocks: [],
                    isBotTyping: false,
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
                    hasChanges: false,
                    lastSavedVersionId: 1,
                    lastSavedContent: '',
                    isLoading: false,
                    currentVersionNumber: 1,
                    isStreaming: false,
                    streamingContent: '',
                    documentBlocks: blocks,
                    isBotTyping,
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
    // Cleanup actions
    clearWorknoteState: state.clearWorknoteState,
    clearAllWorknoteStates: state.clearAllWorknoteStates,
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
