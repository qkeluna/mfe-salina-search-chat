import { create } from 'zustand';

export interface MarkdownTextSplit {
  position_id: number;
  sentences: string;
}

export interface MarkdownText {
  position_id: number;
  splits: MarkdownTextSplit[];
  token_count: number;
}

export interface StoreState {
  activePdfTab: 'pdf' | 'document';
  setActivePdfTab: (value: 'pdf' | 'document') => void;

  highlightedBlockId: number | null;
  setHighlightedBlockId: (id: number | null) => void;
}

export const useDocumentMarkdownStore = create<StoreState>()((set) => ({
  activePdfTab: 'pdf',
  setActivePdfTab: (value: 'pdf' | 'document') => set({ activePdfTab: value }),

  highlightedBlockId: null,
  setHighlightedBlockId: (id: number | null) => set({ highlightedBlockId: id }),
}));
