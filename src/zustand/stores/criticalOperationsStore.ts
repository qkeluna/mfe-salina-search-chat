import { create } from 'zustand';

export type CriticalOperationType =
  | 'file_upload'
  | 'transcoding'
  | 'vad_progress'
  | 'sending_message';

export interface CriticalOperation {
  id: string;
  type: CriticalOperationType;
  description: string;
  startedAt: number;
  processId?: string;
  uploadId?: string;
  abortHandler?: () => Promise<void> | void;
}

interface CriticalOperationsState {
  operations: CriticalOperation[];
  addOperation: (operation: CriticalOperation) => void;
  removeOperation: (id: string) => void;
  hasCriticalOperations: () => boolean;
  getOperationsByType: (type: CriticalOperationType) => CriticalOperation[];
  clearAll: () => void;
}

export const useCriticalOperationsStore = create<CriticalOperationsState>(
  (set, get) => ({
    operations: [],

    addOperation: (operation) =>
      set((state) => {
        // Prevent duplicates
        const exists = state.operations.some((op) => op.id === operation.id);
        if (exists) {
          return state;
        }
        return {
          operations: [...state.operations, operation],
        };
      }),

    removeOperation: (id) =>
      set((state) => ({
        operations: state.operations.filter((op) => op.id !== id),
      })),

    hasCriticalOperations: () => get().operations.length > 0,

    getOperationsByType: (type) =>
      get().operations.filter((op) => op.type === type),

    clearAll: () => set({ operations: [] }),
  }),
);
