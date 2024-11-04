import { create } from 'zustand';
import { createStoreWithSelectors } from './createStoreWithSelectors';

export interface StoreState {
  showTimeline: boolean;
  setShowTimeline: (value: boolean) => void;

  zoomSize: number;
  setZoomSize: (value: number) => void;

  waveformIsReady: boolean;
  setIsWaveformReady: (value: boolean) => void;
}

export const timelineStore = create<StoreState>()((set) => {
  return {
    showTimeline: false,
    setShowTimeline: (value: boolean) => set({ showTimeline: value }),
    zoomSize: 85,
    setZoomSize: (value: number) => set({ zoomSize: value }),

    waveformIsReady: false,
    setIsWaveformReady: (value: boolean) => set({ waveformIsReady: value }),
  };
});

export const useTimelineStore = createStoreWithSelectors(timelineStore);
