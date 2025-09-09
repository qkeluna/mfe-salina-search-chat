// /* eslint-disable prefer-destructuring */
// /* eslint-disable no-restricted-syntax */
// import { MutableRefObject } from 'react';
// import ReactPlayer from 'react-player';
// // import { create } from 'zustand';

// import { SetState, create } from 'zustand';
// import { createStoreWithSelectors } from './createStoreWithSelectors';

// interface VideoPlayerActions {
//   playerKey: number;
//   videoCurrentTime: number;
//   videoDuration: number;
//   videoIsPlaying: boolean | undefined;
//   videoIsReady: boolean;
//   videoVolume: number;
//   previousVideoVolume: number;
// }

// const videoPlayerDefault = {
//   playerKey: 0,
//   videoCurrentTime: 0,
//   videoDuration: 0,
//   videoIsPlaying: false,
//   videoIsReady: false,
//   videoVolume: 1,
//   previousVideoVolume: 1,
// };

// export interface VideoPlayerState {
//   videoPlayer: VideoPlayerActions;
//   setVideoPlayer: (value: Partial<VideoPlayerActions>) => void;

//   videoCurrentTime: number;
//   setVideoCurrentTime: (value: number) => void;

//   isVideoPlaying: boolean;
//   setIsVideoPlaying: (value: boolean) => void;

//   playerRef: MutableRefObject<ReactPlayer | null>;
//   setPlayerRef: (playerRef: MutableRefObject<ReactPlayer | null>) => void;

//   videoJSPlayerRef: any;
//   setVideoJSPlayerRef: (playerRef: any) => void;

//   jumpTime: number;
//   setJumpTime: (value: number) => void;

//   activeTranscript: string | undefined;
//   setActiveTranscript: (value: string) => void;

//   videoDuration: number;
//   setVideoDuration: (value: number) => void;

//   showPip: boolean;
//   setShowPip: (value: boolean) => void;

//   showVideo: boolean;
//   setShowVideo: (value: boolean) => void;

//   showClosCaption: boolean;
//   setShowClosCaption: (value: boolean) => void;

//   isFullscreen: boolean;
//   setIsFullscreen: (value: boolean) => void;

//   setResetPlayerState: () => void;
// }

// const zustandVideoPlayerStore = (set: SetState<VideoPlayerState>) => ({
//   videoPlayer: videoPlayerDefault,
//   setVideoPlayer: (videoPlayer: Partial<VideoPlayerActions>) =>
//     set((state) => {
//       // console.log({ OLD: state.videoPlayer, NEW: videoPlayer });
//       return {
//         videoPlayer: { ...state.videoPlayer, ...videoPlayer },
//       };
//     }),

//   videoCurrentTime: 0,
//   setVideoCurrentTime: (videoCurrentTime: number) => set({ videoCurrentTime }),

//   isVideoPlaying: false,
//   setIsVideoPlaying: (isVideoPlaying: boolean) => set({ isVideoPlaying }),

//   playerRef: { current: null },
//   setPlayerRef: (playerRef: MutableRefObject<ReactPlayer | null>) =>
//     set({ playerRef }),

//   videoJSPlayerRef: null,
//   setVideoJSPlayerRef: (videoJSPlayerRef: any) => set({ videoJSPlayerRef }),

//   activeTranscript: undefined,
//   setActiveTranscript: (value: string) => set({ activeTranscript: value }),

//   showPip: false,
//   setShowPip: (value: boolean) => set({ showPip: value }),

//   showVideo: true,
//   setShowVideo: (value: boolean) => set({ showVideo: value }),

//   showClosCaption: false,
//   setShowClosCaption: (value: boolean) => set({ showClosCaption: value }),

//   isFullscreen: false,
//   setIsFullscreen: (value: boolean) => set({ isFullscreen: value }),

//   jumpTime: 0,
//   setJumpTime: (value: number) => set({ jumpTime: value }),

//   setResetPlayerState: () => set({ videoPlayer: videoPlayerDefault }),
// });

// const usevideoPlayerStore = create<VideoPlayerState>(zustandVideoPlayerStore);

// export const videoPlayerStore = createStoreWithSelectors(usevideoPlayerStore);

/* eslint-disable prefer-destructuring */
/* eslint-disable no-restricted-syntax */
import { MutableRefObject } from 'react';
import ReactPlayer from 'react-player';
// import { create } from 'zustand';

import { SetState, create } from 'zustand';
import { createStoreWithSelectors } from './createStoreWithSelectors';

interface VideoPlayerActions {
  playerKey: number;
  videoCurrentTime: number;
  videoDuration: number;
  videoIsPlaying: boolean | undefined;
  videoIsReady: boolean;
  videoVolume: number;
  previousVideoVolume: number;
}

const videoPlayerDefault = {
  playerKey: 0,
  videoCurrentTime: 0,
  videoDuration: 0,
  videoIsPlaying: false,
  videoIsReady: false,
  videoVolume: 1,
  previousVideoVolume: 1,
};

export interface VideoPlayerState {
  videoPlayer: VideoPlayerActions;
  setVideoPlayer: (value: Partial<VideoPlayerActions>) => void;

  videoCurrentTime: number;
  setVideoCurrentTime: (value: number) => void;

  isVideoPlaying: boolean;
  setIsVideoPlaying: (value: boolean) => void;

  playerRef: MutableRefObject<ReactPlayer | null>;
  setPlayerRef: (playerRef: MutableRefObject<ReactPlayer | null>) => void;

  activeTranscript: string | undefined;
  setActiveTranscript: (value: string) => void;

  showPip: boolean;
  setShowPip: (value: boolean) => void;

  showVideo: boolean;
  setShowVideo: (value: boolean) => void;

  isVideoSeeking: boolean;
  setIsVideoSeeking: (value: boolean) => void;

  wasPlayingBeforeSeek: boolean;
  setWasPlayingBeforeSeek: (value: boolean) => void;

  showClosCaption: boolean;
  setShowClosCaption: (value: boolean) => void;

  isFullscreen: boolean;
  setIsFullscreen: (value: boolean) => void;

  videoDuration: number;
  setVideoDuration: (value: number) => void;

  videoJSPlayerRef: any;
  setVideoJSPlayerRef: (playerRef: any) => void;

  setResetPlayerState: () => void;

  isInPiP: boolean;
  setIsInPiP: (value: boolean) => void;

  resetAudioContext: boolean;
  setResetAudioContext: (value: boolean) => void;
}

const zustandVideoPlayerStore = (set: SetState<VideoPlayerState>) => ({
  videoPlayer: videoPlayerDefault,
  setVideoPlayer: (videoPlayer: Partial<VideoPlayerActions>) =>
    set((state) => {
      // console.log({ OLD: state.videoPlayer, NEW: videoPlayer });
      return {
        videoPlayer: { ...state.videoPlayer, ...videoPlayer },
      };
    }),

  videoCurrentTime: 0,
  setVideoCurrentTime: (videoCurrentTime: number) => set({ videoCurrentTime }),

  isVideoPlaying: false,
  setIsVideoPlaying: (isVideoPlaying: boolean) => set({ isVideoPlaying }),

  isVideoSeeking: false,
  setIsVideoSeeking: (isVideoSeeking: boolean) => set({ isVideoSeeking }),

  playerRef: { current: null },
  setPlayerRef: (playerRef: MutableRefObject<ReactPlayer | null>) =>
    set({ playerRef }),

  activeTranscript: undefined,
  setActiveTranscript: (value: string) => set({ activeTranscript: value }),

  wasPlayingBeforeSeek: false,
  setWasPlayingBeforeSeek: (value: boolean) =>
    set({ wasPlayingBeforeSeek: value }),

  showPip: false,
  setShowPip: (value: boolean) => set({ showPip: value }),

  showVideo: true,
  setShowVideo: (value: boolean) => set({ showVideo: value }),

  showClosCaption: false,
  setShowClosCaption: (value: boolean) => set({ showClosCaption: value }),

  isFullscreen: false,
  setIsFullscreen: (value: boolean) => set({ isFullscreen: value }),

  videoDuration: 0,
  setVideoDuration: (value: number) => set({ videoDuration: value }),

  videoJSPlayerRef: null,
  setVideoJSPlayerRef: (videoJSPlayerRef: any) => set({ videoJSPlayerRef }),

  setResetPlayerState: () => set({ videoPlayer: videoPlayerDefault }),

  isInPiP: false,
  setIsInPiP: (value: boolean) => set({ isInPiP: value }),

  resetAudioContext: false,
  setResetAudioContext: (value: boolean) => set({ resetAudioContext: value }),
});

export const usevideoPlayerStore = create<VideoPlayerState>(
  zustandVideoPlayerStore,
);

export const videoPlayerStore = createStoreWithSelectors(usevideoPlayerStore);
