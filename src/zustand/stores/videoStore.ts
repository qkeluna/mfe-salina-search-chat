/* eslint-disable no-restricted-syntax */
// import { socket } from '@/socket';
// import { create } from 'zustand';

// import { SetState, create } from 'zustand';
// import { createStoreWithSelectors } from './createStoreWithSelectors';
import { StoreApi, UseBoundStore, SetState, create } from 'zustand';
import { shallow } from 'zustand/shallow';

type GenericState = Record<string, any>;
const createStoreWithSelectors = <T extends GenericState>(
  store: UseBoundStore<StoreApi<T>>,
): (<K extends keyof T>(keys: K[]) => Pick<T, K>) => {
  const useStore: <K extends keyof T>(keys: K[]) => Pick<T, K> = <
    K extends keyof T,
  >(
    keys: K[],
  ) => {
    return store((state) => {
      const x: any = {};
      if (Array.isArray(keys)) {
        for (const key of keys) {
          x[key] = state[key];
        }
      }

      return x as Pick<T, K>;
    }, shallow);
  };

  return useStore;
};

export type ContextType = {
  setTranscription: React.Dispatch<
    React.SetStateAction<IProgressiveTranscription[] | undefined>
  >;
  transcription?: IProgressiveTranscription[];
  parsedCloseCaption?: IProgressiveTranslation[];
  setParsedCloseCaption: React.Dispatch<
    React.SetStateAction<IProgressiveTranslation[]>
  >;
};

export interface IWaveform {
  bits: number;
  channels: number;
  data: (Float32Array | number[])[];
  length: number;
  sample_rate: number;
  samples_per_pixel: number;
  version: number;
}

export interface IWordSegments {
  timestamp_end: string;
  timestamp_start: string;
  confidence: number;
  timestamp_text: string;
  word_segment_idx: number;
  _id?: string;
}

export interface ISegments {
  timestamp_start: string;
  timestamp_end: string;
  timestamp_text: string;
  words?: IWordSegments[];
  segment_idx: number;
  _id: string;
  proofread?: boolean;
  language?: string;
  language_code?: string;
}

export interface IProgressiveTranscription {
  language_code: string;
  language?: string;
  text: string;
  segments: ISegments[];
  transcription_segment?: number;
}

export interface IProgressiveTranslation {
  language_code: string;
  text: string;
  segments: Omit<ISegments, 'words'>[];
}

export interface IVideo {
  id: string;
  video_url: string | ArrayBuffer | Blob;
  audio_url: string;
  file_name: string;
  source_file_type: string;
  created_at: string;
  video_base64?: string | ArrayBuffer | Blob | null;
  audio_base64?: string | ArrayBuffer | Blob | null;
  thumbnail?: string;
  video_source: File;
  waveform?: IWaveform;
  translations?: any[];
  transcript?: IProgressiveTranscription[] | [];
  status?: string;
  bebot_file_id?: string;
  bebot_room_id?: string;
  video_summary?: string;
}

export interface IVideoDataDB {
  id: string;
  file_name: string;
  source_file_type: string;
  created_at: string;
  thumbnail?: string;
  status?: string;
  bebot_file_id?: string;
  bebot_room_id?: string;
  video_url: string | ArrayBuffer | Blob;
  audio_url: string;
  video_source?: File;
  language?: string;
  language_code?: string;
}

export interface IVideoTranscriptionDB {
  isComplete: boolean;
  numberpagescached: number;
  data: IProgressiveTranscription[];
}

export interface ICachedTranscriptions {
  [key: string]: Object[];
}
export interface StoreState {
  uploadedVideos: IVideo[];
  setUploadedVideos: (value: IVideo[]) => void;
  removeVideos: () => void;
  transcodedData: IVideo;
  setTranscodedData: (value: IVideo | any, toAppend?: boolean) => void;
  clearTranscodedData: () => void;
  loaded: boolean;
  setLoaded: (value: boolean) => void;
  isWsConnected: boolean;
  setIsWsConnected: (value: boolean) => void;
  transcription?: IProgressiveTranscription[];
  setTranscription: (
    value: IProgressiveTranscription[],
    toAppend?: boolean,
  ) => void;
  status: string;
  setStatus: (value: string) => void;
  refetch: boolean;
  setRefetch: (value: boolean) => void;
  thumbnail: string;
  setThumbnail: (value: string) => void;
  numberpagescached: number;
  setnumberpagescached: (value: number) => void;
  isTranscriptionComplete: boolean;
  setisTranscriptionComplete: (value: boolean) => void;
  currentTranscriptPage: number;
  setcurrentTranscriptPage: (value: number) => void;
  totalTranscriptPages: number;
  settotalTranscriptPages: (value: number) => void;
  cachedTranscriptions: ICachedTranscriptions;
  setcachedTranscriptions: (value: ICachedTranscriptions) => void;

  initialVideoLanguage: string;
  setInitialVideoLanguage: (value: string) => void;
}

const transcodedDataInitialValue: IVideo = {
  id: '',
  video_url: '',
  audio_url: '',
  file_name: 'input-mp3',
  source_file_type: 'video/mp4',
  created_at: '',
  video_base64: '',
  audio_base64: '',
  thumbnail: '',
  video_source: new File([], ''),
  waveform: undefined,
};

const zustandVideoStore = (set: SetState<StoreState>) => ({
  uploadedVideos: [],
  setUploadedVideos: (value: IVideo[]) => set({ uploadedVideos: value }),
  removeVideos: () => set({ uploadedVideos: [] }),
  transcodedData: transcodedDataInitialValue,
  clearTranscodedData: () =>
    set({ transcodedData: transcodedDataInitialValue }),
  // setTranscodedData: (value: IVideo) => set({ transcodedData: value }),
  setTranscodedData: (value: IVideo | any, toAppend?: boolean) => {
    if (toAppend) {
      set((state: any) => {
        if (state.transcodedData) {
          return { transcodedData: { ...state.transcodedData, ...value } };
        }

        return { transcodedData: value };
      });
      return;
    }
    set({ transcodedData: value });
  },
  loaded: false,
  setLoaded: (value: boolean) => set({ loaded: value }),
  isWsConnected: true,
  setIsWsConnected: (value: boolean) => set({ isWsConnected: value }),
  transcription: undefined,
  setTranscription: (
    value: IProgressiveTranscription[],
    toAppend?: boolean,
  ) => {
    if (toAppend) {
      set((state: any) => {
        if (state.transcription) {
          return { transcription: [...state.transcription, ...value] };
        }

        return { transcription: value };
      });
      return;
    }
    set({ transcription: value });
  },
  status: '',
  setStatus: (value: string) => set({ status: value }),
  refetch: false,
  setRefetch: (value: boolean) => set({ refetch: value }),
  thumbnail: '',
  setThumbnail: (value: string) => set({ thumbnail: value }),
  numberpagescached: 1,
  setnumberpagescached: (value: number) => set({ numberpagescached: value }),
  isTranscriptionComplete: false,
  setisTranscriptionComplete: (value: boolean) =>
    set({ isTranscriptionComplete: value }),
  currentTranscriptPage: 1,
  setcurrentTranscriptPage: (value: number) =>
    set({ currentTranscriptPage: value }),
  totalTranscriptPages: 1,
  settotalTranscriptPages: (value: number) =>
    set({ totalTranscriptPages: value }),
  cachedTranscriptions: {},
  setcachedTranscriptions: (value: ICachedTranscriptions) =>
    set({ cachedTranscriptions: value }),

  initialVideoLanguage: '',
  setInitialVideoLanguage: (value: string) =>
    set({ initialVideoLanguage: value }),
});

const useInitVideoStore = create<StoreState>()(zustandVideoStore);

export const useVideoStore = createStoreWithSelectors(useInitVideoStore);
