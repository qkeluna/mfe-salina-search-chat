/* eslint-disable no-restricted-syntax */
import {
  ITranscribeSchema,
  ITranscriptTimestamps,
} from '@/lib/typings/ISalina';
// import { create } from 'zustand';

import { SetState, create } from 'zustand';
import { IWordSegments } from './videoStore';
import { createStoreWithSelectors } from './createStoreWithSelectors';

export type TranscriptWordProps = IWordSegments;

export type SegmentWordProps = {
  segment_idx: number;
  timestamp_end: string;
  timestamp_start: string;
  timestamp_text: string;
  words: TranscriptWordProps[];
};

export type TranscriptItem = {
  segment_idx: number;
  // segments: SegmentWordProps[];
  timestamp_cpl: number;
  timestamp_cpm: number;
  timestamp_cps: number;
  timestamp_end: string;
  timestamp_start: string;
  timestamp_text: string;
  timestamp_wpm: number;
  timestamp_wps: number;
  words: TranscriptWordProps[];
};

export type EditInfo = {
  text: string;
  wps: number;
  wpm: number;
  cps: number;
  cpm: number;
  cpl: number;
};

type ProcessStatusProps = {
  statusInPercentage: string;
  statusInWords: string;
};

export type CloseCaptionType = 'off' | 'transcript' | 'translated';

interface TranscribeState {
  closeCaptionDetails?: ITranscriptTimestamps[];
  chunkedCloseCaptionDetails?: ITranscriptTimestamps[];
  transcriptDetails: any[];
  videoDetails?: ITranscribeSchema;
  videoLink: string;
  processId: string | undefined;

  processStatus?: ProcessStatusProps;
  setProcessStatus: (reponse: ProcessStatusProps) => void;

  setCloseCaptionDetails: (
    closeCaptionDetails: ITranscriptTimestamps[],
  ) => void;
  setChunkedCloseCaptionDetails: (
    chunkedCloseCaptionDetails: ITranscriptTimestamps[],
  ) => void;
  setTranscriptDetails: (value: any) => void;
  setVideoDetails: (value?: ITranscribeSchema) => void;
  setVideoLink: (value: string) => void;
  setProcessId: (processId: string | undefined) => void;

  wordTranscriptDetails: TranscriptWordProps[];
  setWordTranscriptDetails: (response: TranscriptWordProps[]) => void;

  isHighlightedText: boolean;
  setIsHighlightedText: (response: boolean) => void;
  chunkedDuration: any[];
  setChunkedDuration: (value: any[]) => void;
  currentTimestamp: string;
  setCurrentTimestamp: (value: string) => void;
  clickedProgress: boolean;
  setClickedProgress: (value: boolean) => void;
  audioStreamLink: string;
  setAudioStreamLink: (value: string) => void;
  showShareModal: boolean;
  setShowShareModal: (value: boolean) => void;
  generatedShareToken?: string;
  setGeneratedShareToken: (value?: string) => void;
  updatedTranscribeTimestamp: ITranscriptTimestamps[];
  setUpdatedTranscribeTimestamp: (value: ITranscriptTimestamps[]) => void;
  salinaTranscribe: boolean;
  setSalinaTranscribe: (value: boolean) => void;

  currentCloseCaption: string;
  setCurrentCloseCaption: (value: string) => void;

  // cc for close caption
  selectedCCToShow: CloseCaptionType;
  setSelectedCCToShow: (value: CloseCaptionType) => void;

  showChatroom: boolean;
  setShowChatroom: (value: boolean) => void;
  showTranscriptWithCC: boolean;
  setShowTranscriptWithCC: (value: boolean) => void;
  showNotes: boolean;
  setShowNotes: (value: boolean) => void;
  isNotesClicked: boolean;
  setIsNotesClicked: (value: boolean) => void;
  activeNoteId: string;
  setActiveNoteId: (value: string) => void;
  editInfo: EditInfo;
  setEditInfo: (value: EditInfo) => void;
}

const zustandTranscribeStore = (set: SetState<TranscribeState>) => ({
  closeCaptionDetails: [],
  chunkedCloseCaptionDetails: [],
  transcriptDetails: [],
  videoDetails: undefined,
  videoLink: '',
  processId: undefined,

  processStatus: { statusInPercentage: '', statusInWords: '' },
  setProcessStatus: (response: any) => set({ processStatus: { ...response } }),

  setCloseCaptionDetails: (closeCaptionDetails: ITranscriptTimestamps[]) =>
    set({ closeCaptionDetails }),

  setChunkedCloseCaptionDetails: (
    chunkedCloseCaptionDetails: ITranscriptTimestamps[],
  ) => set({ chunkedCloseCaptionDetails }),

  // insertItem: (
  //   indexBefore: ITranscriptTimestamps,
  //   newItem: ITranscriptTimestamps,
  // ) =>
  //   set((state) => {
  //     const newItems = [...(state.closeCaptionDetails || [])];
  //     const position = indexBefore.segment_idx
  //       ? indexBefore.segment_idx + 1
  //       : 0; // Calculate the position after the element at indexBefore
  //     newItems.splice(position, 0, newItem); // Insert the new item at the calculated position
  //     return { items: newItems };
  //   }),

  setTranscriptDetails: (value: any) => set({ transcriptDetails: value }),
  setVideoDetails: (value?: ITranscribeSchema) => set({ videoDetails: value }),
  setVideoLink: (value: string) => set({ videoLink: value }),
  setProcessId: (processId: string | undefined) => set({ processId }),

  wordTranscriptDetails: [],
  setWordTranscriptDetails: (response: TranscriptWordProps[]) =>
    set({ wordTranscriptDetails: response }),

  isHighlightedText: false,
  setIsHighlightedText: (response: boolean) =>
    set({ isHighlightedText: response }),

  chunkedDuration: [],
  setChunkedDuration: (value: any[]) => set({ chunkedDuration: value }),
  currentTimestamp: '00:00:00.000',
  setCurrentTimestamp: (value: string) => set({ currentTimestamp: value }),
  clickedProgress: false,
  setClickedProgress: (value: boolean) => set({ clickedProgress: value }),
  audioStreamLink: '',
  setAudioStreamLink: (value: string) => set({ audioStreamLink: value }),
  showShareModal: false,
  setShowShareModal: (value: boolean) => set({ showShareModal: value }),
  generatedShareToken: undefined,
  setGeneratedShareToken: (value?: string) =>
    set({ generatedShareToken: value }),
  updatedTranscribeTimestamp: [],
  setUpdatedTranscribeTimestamp: (value: ITranscriptTimestamps[]) =>
    set({ updatedTranscribeTimestamp: value }),
  salinaTranscribe: false,
  setSalinaTranscribe: (value: boolean) => set({ salinaTranscribe: value }),

  currentCloseCaption: '',
  setCurrentCloseCaption: (value: string) =>
    set({ currentCloseCaption: value }),

  selectedCCToShow: 'off',
  setSelectedCCToShow: (value: any) => set({ selectedCCToShow: value }),

  showChatroom: false,
  setShowChatroom: (value: boolean) => set({ showChatroom: value }),
  showTranscriptWithCC: false,
  setShowTranscriptWithCC: (value: boolean) =>
    set({ showTranscriptWithCC: value }),
  showNotes: false,
  setShowNotes: (value: boolean) => set({ showNotes: value }),
  isNotesClicked: false,
  setIsNotesClicked: (value: boolean) => set({ isNotesClicked: value }),
  activeNoteId: '',
  setActiveNoteId: (value: string) => set({ activeNoteId: value }),
  editInfo: {
    text: '',
    wps: 0,
    wpm: 0,
    cps: 0,
    cpm: 0,
    cpl: 0,
  },
  setEditInfo: (value: EditInfo) => set({ editInfo: value }),
});

export const usetranscribeStore = create<TranscribeState | any>()(
  zustandTranscribeStore,
);

export const transcribeStore = createStoreWithSelectors(usetranscribeStore);
