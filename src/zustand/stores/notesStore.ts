import { create } from 'zustand';

type SummaryStoreType = {
  notes: any[];
  setNotes: (value: any) => void;
  notesMeta: any;
  setNotesMeta: (value: any) => void;
  selectedNote: any;
  setSelectedNote: (value: any) => void;
  currentNote: string;
  setCurrentNote: (value: string) => void;
  toggleView: boolean;
  setToggleView: (value: boolean) => void;
  selectedNoteToMove: string;
  setSelectedNoteToMove: (value: string) => void;
  currentPage: number;
  setCurrentPage: (value: number) => void;
  isTagsModalOpen: boolean;
  setIsTagsModalOpen: (value: boolean) => void;
  isLoading: boolean;
  setIsLoading: (value: boolean) => void;

  // Insert notes in Project Knowledge Section
  selectedNotesForProject: any[];
  setSelectedNotesForProject: (value: any) => void;
};

export const useNotesStore = create<SummaryStoreType>((set) => ({
  notes: [],
  // setNotes: (value: any) =>
  //   set((state) => ({ notes: [...state.notes, ...value] })),
  setNotes: (value: any) => set({ notes: value }),
  notesMeta: '',
  setNotesMeta: (value: any) => set({ notesMeta: value }),
  selectedNote: {},
  setSelectedNote: (value: any) => set({ selectedNote: value }),
  currentNote: '',
  setCurrentNote: (value: string) => set({ currentNote: value }),
  toggleView: false,
  setToggleView: (value: boolean) => set({ toggleView: value }),
  selectedNoteToMove: '',
  setSelectedNoteToMove: (value: string) => set({ selectedNoteToMove: value }),
  currentPage: 1,
  setCurrentPage: (value: number) => set({ currentPage: value }),
  isTagsModalOpen: false,
  setIsTagsModalOpen: (value: boolean) => set({ isTagsModalOpen: value }),
  isLoading: true,
  setIsLoading: (value: boolean) => set({ isLoading: value }),

  // Insert notes in Project Knowledge Section
  selectedNotesForProject: [],
  setSelectedNotesForProject: (value: any) =>
    set({ selectedNotesForProject: value }),
}));
